FROM python:3.12-slim
RUN pip install --no-cache-dir "requests==2.32.3" "pyjwt[crypto]==2.10.1"
COPY lab /lab
WORKDIR /lab
ENTRYPOINT ["python", "-B", "lab.py"]
