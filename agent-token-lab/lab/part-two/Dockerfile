FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends postgresql-client git gnupg && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir "requests==2.32.3" "pyjwt[crypto]==2.10.1"
# Only nx24 needs this one. If it can't be installed, all other cases still run
RUN pip install --no-cache-dir "mcp==2.3.0" || echo "The MCP toolkit was not installed. nx24 will not run."
COPY lab /lab
WORKDIR /lab
ENTRYPOINT ["python", "-B", "lab.py"]
