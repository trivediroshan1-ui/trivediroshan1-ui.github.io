FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends postgresql-client && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir "requests==2.32.3" "pyjwt[crypto]==2.10.1"
COPY lab /lab
WORKDIR /lab
ENTRYPOINT ["python", "-B", "lab.py"]
