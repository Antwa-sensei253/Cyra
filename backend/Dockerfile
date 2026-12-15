# CYRA backend, packaged for a Hugging Face Docker Space.
# The Space runs containers as UID 1000, so the app is owned by a user with
# that UID and nothing below runs as root.
FROM python:3.10-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PORT=7860

# Build dependencies for psycopg2 and any package without a wheel.
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Match the UID Hugging Face uses to run the container.
RUN useradd -m -u 1000 user
ENV HOME=/home/user \
    PATH=/home/user/.local/bin:$PATH

WORKDIR /app

# Install python dependencies first so code changes do not rebuild them.
COPY requirements.txt /app/
RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -r requirements.txt

# ai/services/ats_service.py downloads NLTK data at import time; doing it here
# keeps the first request fast and keeps the Space off the network at startup.
RUN python -m nltk.downloader -d /usr/local/share/nltk_data \
    stopwords punkt averaged_perceptron_tagger

COPY --chown=user:user . /app/

USER user

EXPOSE 7860

# Migrations and collectstatic run on every start, then gunicorn takes over.
# --timeout is generous because the AI endpoints wait on the Groq API.
CMD ["sh", "-c", "python manage.py migrate --noinput && python manage.py collectstatic --noinput && exec gunicorn backend.wsgi:application --bind 0.0.0.0:7860 --workers 2 --timeout 120 --access-logfile - --error-logfile -"]
