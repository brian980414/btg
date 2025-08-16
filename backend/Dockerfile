FROM python:3.12-slim

WORKDIR /app

# deps primero (mejor caché)
#COPY backend/requirements.txt /app/requirements.txt
COPY ./requirements.txt /app/requirements.txt
RUN pip install --upgrade pip && pip install -r /app/requirements.txt

# copia TODO el backend
COPY ./ /app/
#COPY backend/ /app/

# entrypoint
COPY ./entrypoint.sh /app/entrypoint.sh
#COPY backend/entrypoint.sh /app/entrypoint.sh
RUN chmod +x /app/entrypoint.sh

EXPOSE 8000
CMD ["/app/entrypoint.sh"]
