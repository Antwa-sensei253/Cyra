from datetime import timedelta
from django.utils import timezone
from django.conf import settings
from rest_framework.authentication import TokenAuthentication
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.authtoken.models import Token

# How long a token is valid for (in seconds). Default to 3600 (1 hour).
EXPIRE_SECONDS = getattr(settings, 'TOKEN_EXPIRED_AFTER_SECONDS', 3600)

class ExpiringTokenAuthentication(TokenAuthentication):
    """
    Extends default token auth to have an expiration time.
    If the token has expired, it is deleted and an AuthenticationFailed error is raised.
    """
    
    def try_authenticate_credentials(self, key):
        try:
            token = Token.objects.select_related('user').get(key=key)
        except Token.DoesNotExist:
            from django.utils.translation import gettext_lazy as _
            raise AuthenticationFailed(_('Invalid token.'))

        if not token.user.is_active:
            raise AuthenticationFailed('User inactive or deleted.')

        # Check if token is expired
        time_elapsed = timezone.now() - token.created
        if time_elapsed > timedelta(seconds=EXPIRE_SECONDS):
            # Delete the expired token
            token.delete()
            raise AuthenticationFailed('Token has expired. Please log in again.')

        return (token.user, token)

    def authenticate_credentials(self, key):
        return self.try_authenticate_credentials(key)
