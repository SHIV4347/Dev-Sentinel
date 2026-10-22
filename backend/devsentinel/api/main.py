"""
Main FastAPI application factory and router registration for DevSentinel.
"""

from __future__ import annotations

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from devsentinel.api.analyzer import router as analyzer_router
from devsentinel.api.auth import router as auth_router
from devsentinel.api.docs_manager import router as docs_router
from devsentinel.api.health import router as health_router
from devsentinel.api.multi_agent import router as multi_agent_router
from devsentinel.api.registry import router as registry_router
from devsentinel.api.reporter import router as reporter_router
from devsentinel.api.violations import router as violations_router
from devsentinel.core.config import get_settings
from devsentinel.core.exceptions import DevSentinelError
from devsentinel.core.logging import configure_logging, get_logger
from devsentinel.core.responses import error_response

logger = get_logger(__name__)


def create_app() -> FastAPI:
    """Create and configure the FastAPI application instance."""
    settings = get_settings()
    configure_logging(level=settings.log_level)

    app = FastAPI(
        title=settings.app_name,
        description="DevSentinel AI Engineering Governance Platform API",
        version="0.1.0",
        docs_url="/docs",
        redoc_url="/redoc",
    )

    # Enable CORS for local development and dashboard
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Custom Exception Handlers
    @app.exception_handler(DevSentinelError)
    async def devsentinel_error_handler(request: Request, exc: DevSentinelError) -> JSONResponse:
        logger.warning(
            f"DevSentinel domain error: {exc.message}",
            extra={"path": request.url.path, "details": exc.details},
        )
        payload = error_response(
            code=exc.__class__.__name__,
            message=exc.message,
            details=exc.details,
        )
        return JSONResponse(status_code=400, content=payload)

    @app.exception_handler(RequestValidationError)
    async def validation_error_handler(
        request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        logger.warning(
            f"Validation error on {request.url.path}",
            extra={"errors": exc.errors()},
        )
        payload = error_response(
            code="REQUEST_VALIDATION_ERROR",
            message="Invalid request payload",
            details=exc.errors(),
        )
        return JSONResponse(status_code=422, content=payload)

    # Register Routers
    app.include_router(health_router)
    app.include_router(auth_router)
    app.include_router(analyzer_router)
    app.include_router(registry_router)
    app.include_router(reporter_router)
    app.include_router(violations_router)
    app.include_router(docs_router)
    app.include_router(multi_agent_router)

    return app


app = create_app()
