"""
Authentication and User Identity module for DevSentinel.
"""

from devsentinel.modules.auth.models import (
    AuthTokenResponse,
    DemoLoginRequest,
    UserLoginRequest,
    UserProfile,
    UserRegisterRequest,
    UserRole,
)
from devsentinel.modules.auth.service import AuthenticationError, AuthService

__all__ = [
    "AuthService",
    "AuthenticationError",
    "AuthTokenResponse",
    "DemoLoginRequest",
    "UserLoginRequest",
    "UserProfile",
    "UserRegisterRequest",
    "UserRole",
]
