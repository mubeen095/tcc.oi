# Builds a pinned Moodle release from the official Moodle download tarball.
# Set MOODLE_TARBALL_URL to the exact verified release URL from https://download.moodle.org/
# before building. Example:
#   docker compose build --build-arg MOODLE_TARBALL_URL=https://download.moodle.org/stable405/moodle-4.5.x.tgz
FROM php:8.3-apache

ARG MOODLE_TARBALL_URL=""
ARG DEBIAN_FRONTEND=noninteractive

RUN if [ -z "$MOODLE_TARBALL_URL" ]; then \
      echo "ERROR: set MOODLE_TARBALL_URL to a verified release tarball from https://download.moodle.org/" >&2; \
      exit 1; \
    fi

RUN apt-get update && apt-get install -y --no-install-recommends \
      git unzip curl ca-certificates libicu-dev libzip-dev libpng-dev \
      libjpeg62-turbo-dev libfreetype6-dev libxml2-dev libpq-dev \
      libcurl4-openssl-dev libonig-dev libmagickwand-dev \
      default-mysql-client \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install -j"$(nproc)" intl zip gd mysqli pgsql soap exif opcache \
    && pecl install imagick \
    && docker-php-ext-enable imagick \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

RUN mkdir -p /var/www/moodledata /usr/src/moodle \
    && curl -fsSL "$MOODLE_TARBALL_URL" -o /tmp/moodle.tgz \
    && tar -xzf /tmp/moodle.tgz -C /usr/src/moodle --strip-components=1 \
    && rm -f /tmp/moodle.tgz \
    && cd /usr/src/moodle \
    && composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader \
    && cp -a /usr/src/moodle/. /var/www/html/ \
    && chown -R www-data:www-data /var/www/html /var/www/moodledata

COPY plugins/local_tccbridge /var/www/html/local/tccbridge
RUN chown -R www-data:www-data /var/www/html/local/tccbridge

RUN a2enmod rewrite headers && \
    printf '<Directory /var/www/html>\n  AllowOverride None\n  Require all granted\n</Directory>\n' \
      > /etc/apache2/conf-available/moodle.conf && a2enconf moodle

WORKDIR /var/www/html
EXPOSE 80
