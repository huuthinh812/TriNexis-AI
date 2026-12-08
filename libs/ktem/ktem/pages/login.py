import hashlib

import gradio as gr
from ktem.app import BASE_PATH, BasePage
from ktem.db.models import User, engine
from ktem.pages.landing import (
    INVALID_LOGIN,
    LOGIN_CARD_HEAD_HTML,
    MISSING_LOGIN_FIELDS,
    PASSWORD_TOGGLE_HTML,
    introduction,
    sign_in_art,
)
from ktem.pages.resources.user import create_user
from sqlmodel import Session, select
from theflow.settings import settings as flowsettings

KH_SSO_ENABLED = getattr(flowsettings, "KH_SSO_ENABLED", False)


class LoginPage(BasePage):

    public_events = ["onSignIn"]

    def __init__(self, app):
        self._app = app
        self.on_building_ui()

    def on_building_ui(self):
        gr.HTML(introduction(BASE_PATH), elem_id="tnx-introduction")
        with gr.Row(elem_id="tnx-login-shell"):
            gr.HTML(sign_in_art(BASE_PATH), elem_id="tnx-login-visual")
            with gr.Column(elem_id="tnx-login-card"):
                gr.HTML(LOGIN_CARD_HEAD_HTML)
                self.usn = gr.Textbox(
                    label="Username",
                    placeholder="Enter your username",
                    max_lines=1,
                    elem_id="tnx-login-usn",
                )
                with gr.Group(elem_id="tnx-password-field"):
                    self.pwd = gr.Textbox(
                        label="Password",
                        type="password",
                        placeholder="Enter your password",
                        elem_id="tnx-login-pwd",
                    )
                    gr.HTML(
                        PASSWORD_TOGGLE_HTML, elem_id="tnx-password-action"
                    )
                self.login_status = gr.HTML("", elem_id="tnx-login-status")
                self.btn_login = gr.Button(
                    "Login", variant="primary", elem_id="tnx-login-btn"
                )

    def on_register_events(self):
        onSignIn = gr.on(
            triggers=[self.btn_login.click, self.usn.submit, self.pwd.submit],
            fn=self.submit_login,
            inputs=[self.usn, self.pwd],
            outputs=[self._app.user_id, self.usn, self.pwd, self.login_status],
            show_progress="hidden",
        ).then(
            self.toggle_login_visibility,
            inputs=[self._app.user_id],
            outputs=[self.usn, self.pwd, self.btn_login],
        )
        for event in self._app.get_event("onSignIn"):
            onSignIn = onSignIn.success(**event)

    def toggle_login_visibility(self, user_id):
        return (
            gr.update(visible=user_id is None),
            gr.update(visible=user_id is None),
            gr.update(visible=user_id is None),
        )

    def _on_app_created(self):
        if not KH_SSO_ENABLED:
            return

        onSignIn = self._app.app.load(
            self.login,
            inputs=[self.usn, self.pwd],
            outputs=[self._app.user_id, self.usn, self.pwd],
            show_progress="hidden",
        ).then(
            self.toggle_login_visibility,
            inputs=[self._app.user_id],
            outputs=[self.usn, self.pwd, self.btn_login],
        )
        for event in self._app.get_event("onSignIn"):
            onSignIn = onSignIn.success(**event)

    def on_subscribe_public_events(self):
        self._app.subscribe_event(
            name="onSignOut",
            definition={
                "fn": self.toggle_login_visibility,
                "inputs": [self._app.user_id],
                "outputs": [self.usn, self.pwd, self.btn_login],
                "show_progress": "hidden",
            },
        )

    def submit_login(self, usn, pwd, request: gr.Request):
        user_id, username, password = self.login(usn, pwd, request)
        if user_id is not None:
            return user_id, username, password, ""
        message = INVALID_LOGIN if usn and pwd else MISSING_LOGIN_FIELDS
        return user_id, username, password, f"<p>{message}</p>"

    def login(self, usn, pwd, request: gr.Request):
        try:
            import gradiologin as grlogin

            user = grlogin.get_user(request)
        except (ImportError, AssertionError):
            user = None

        if user:
            user_id = user["sub"]
            with Session(engine) as session:
                stmt = select(User).where(
                    User.id == user_id,
                )
                result = session.exec(stmt).all()

            if result:
                print("Existing user:", user)
                return user_id, "", ""
            else:
                print("Creating new user:", user)
                create_user(
                    usn=user["email"],
                    pwd="",
                    user_id=user_id,
                    is_admin=False,
                )
                return user_id, "", ""
        else:
            if not usn or not pwd:
                return None, usn, pwd

            hashed_password = hashlib.sha256(pwd.encode()).hexdigest()
            with Session(engine) as session:
                stmt = select(User).where(
                    User.username_lower == usn.lower().strip(),
                    User.password == hashed_password,
                )
                result = session.exec(stmt).all()
                if result:
                    return result[0].id, "", ""

                return None, usn, pwd
