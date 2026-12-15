import os
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse

from django.core.exceptions import ImproperlyConfigured
from dotenv import load_dotenv

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent

# Load environment variables from .env in BASE_DIR
load_dotenv(os.path.join(BASE_DIR, '.env'))

# Function to get environment variable or raise error if missing
def get_env_variable(var_name):
    value = os.getenv(var_name)
    if not value:
        raise ImproperlyConfigured(f"Set the {var_name} environment variable in your .env file")
    return value

def get_bool_env(var_name, default=False):
    value = os.getenv(var_name)
    if value is None or not value.strip():
        return default
    return value.strip().lower() in ("1", "true", "yes", "on")

def get_list_env(var_name, default=None):
    value = os.getenv(var_name)
    if not value:
        return list(default or [])
    return [item.strip() for item in value.split(",") if item.strip()]

# SECURITY WARNING: keep the secret key used in production secret!
# On the Space this comes from a secret; the fallback is only for local work.
SECRET_KEY = os.getenv(
    "SECRET_KEY",
    "django-insecure-nma=xi6x2p-crjg^ifqqkapyu1qjd0l=+wn)-rijk_o%$!k3w_",
)

# SECURITY WARNING: don't run with debug turned on in production!
DEBUG = get_bool_env("DEBUG", False)

ALLOWED_HOSTS = get_list_env("ALLOWED_HOSTS", ["*"])

# Application definition
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "corsheaders",
    "rest_framework.authtoken",
    "drf_yasg",
    "api",
    "ai",
]

AUTHENTICATION_BACKENDS = [
    'django.contrib.auth.backends.ModelBackend',
]
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'auth.authentication.ExpiringTokenAuthentication',
        'rest_framework.authentication.BasicAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
    'DEFAULT_THROTTLE_CLASSES': [
        'rest_framework.throttling.AnonRateThrottle',
        'rest_framework.throttling.UserRateThrottle'
    ],
    'DEFAULT_THROTTLE_RATES': {
        'anon': '5/minute',
        'user': '100/day',
        'ai_requests': '10/day',
    }
}

# Token expiration in seconds (e.g., 3600 = 1 hour)
TOKEN_EXPIRED_AFTER_SECONDS = 3600

# Email Backend Configuration
if DEBUG:
    EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend'
else:
    EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'

EMAIL_HOST = os.getenv('EMAIL_HOST', 'smtp.gmail.com')
EMAIL_PORT = int(os.getenv('EMAIL_PORT', '587'))
EMAIL_USE_TLS = get_bool_env('EMAIL_USE_TLS', True)
EMAIL_HOST_USER = os.getenv('EMAIL_HOST_USER', '')
EMAIL_HOST_PASSWORD = os.getenv('EMAIL_HOST_PASSWORD', '')
DEFAULT_FROM_EMAIL = os.getenv('DEFAULT_FROM_EMAIL') or EMAIL_HOST_USER or 'noreply@localhost'

def require_email_settings():
    """Raise a clear error the first time an email is actually sent.

    Keeps the app bootable without SMTP credentials: verification and password
    reset emails are the only features that need them.
    """
    if DEBUG:
        return
    if not EMAIL_HOST_USER or not EMAIL_HOST_PASSWORD:
        raise ImproperlyConfigured(
            "Email is not configured: set EMAIL_HOST_USER and EMAIL_HOST_PASSWORD "
            "(optionally EMAIL_HOST, EMAIL_PORT, DEFAULT_FROM_EMAIL)."
        )

# Frontend URL
FRONTEND_URL = os.getenv('FRONTEND_URL', 'http://localhost:5173')


SPECTACULAR_SETTINGS = {
    'TITLE': 'API',
}

# Swagger settings
SWAGGER_SETTINGS = {
    'SECURITY_DEFINITIONS': {
        'Token': {
            'type': 'apiKey',
            'name': 'Authorization',
            'in': 'header',
            'description': 'Example: "Token <your_drf_token>"',
        },
        'BasicAuth': {
            'type': 'basic',
        },
    },
    'USE_SESSION_AUTH': False,
}

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    # WhiteNoise serves Django's static files (admin, swagger) from STATIC_ROOT.
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

##### AI SETTINGS #####
# Read from the environment instead of failing at import time: the AI endpoints
# raise a clear error when the key is missing, every other view keeps working.
GROQ_API_KEY = os.getenv('GROQ_API_KEY', '')
GROQ_API_ENDPOINT = os.getenv('GROQ_API_ENDPOINT', 'https://api.groq.com/openai/v1/chat/completions')
GROQ_MODEL_NAME = os.getenv('GROQ_MODEL_NAME', 'llama-3.3-70b-versatile')

APPEND_SLASH = False

# CORS / CSRF. The Vercel frontend and the Space URL are separate origins, so
# both are listed through the environment instead of allowing every origin.
CORS_ALLOWED_ORIGINS = get_list_env('CORS_ALLOWED_ORIGINS', [
    'http://localhost:5173',
    'http://localhost:8080',
])
CSRF_TRUSTED_ORIGINS = get_list_env('CSRF_TRUSTED_ORIGINS', CORS_ALLOWED_ORIGINS)

ROOT_URLCONF = "backend.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "backend.wsgi.application"

def database_from_url(url):
    """Build a Django DATABASES entry from a postgres:// URL.

    Kept here instead of adding dj-database-url so the dependency list stays
    exactly what the project already uses.
    """
    parsed = urlparse(url)
    if parsed.scheme not in ("postgres", "postgresql"):
        raise ImproperlyConfigured(
            f"DATABASE_URL must start with postgres:// or postgresql://, got '{parsed.scheme}://'"
        )
    config = {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": unquote(parsed.path.lstrip("/")),
        "USER": unquote(parsed.username or ""),
        "PASSWORD": unquote(parsed.password or ""),
        "HOST": parsed.hostname or "",
        "PORT": str(parsed.port or "5432"),
    }
    # Managed Postgres (Neon, Supabase, Render) usually needs sslmode=require.
    query = parse_qs(parsed.query)
    if "sslmode" in query:
        config["OPTIONS"] = {"sslmode": query["sslmode"][0]}
    return config

DATABASE_URL = os.getenv("DATABASE_URL", "")

if DATABASE_URL:
    DATABASES = {"default": database_from_url(DATABASE_URL)}
else:
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.postgresql",
            "NAME": get_env_variable("DB_NAME"),
            "USER": get_env_variable("DB_USER"),
            "PASSWORD": get_env_variable("DB_PASSWORD"),
            "HOST": os.getenv("DB_HOST", "127.0.0.1"),
            "PORT": os.getenv("DB_PORT", "5432"),
        }
    }

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_I18N = True
USE_TZ = True

STATIC_URL = "/static/"
# collectstatic writes here; WhiteNoise serves it in front of the app.
STATIC_ROOT = BASE_DIR / "staticfiles"

# Uploaded resumes and profile images. On a Space this disk is wiped on every
# restart, so treat these files as temporary.
MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

CORS_ALLOWS_CREDENTIALS = True
