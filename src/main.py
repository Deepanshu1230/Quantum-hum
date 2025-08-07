from fastapi import FastAPI, Request
from qiskit_ibm_provider import IBMProvider
from qiskit import QuantumCircuit
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

# Load environment variables from .env
load_dotenv()

app = FastAPI()

# CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load API key securely from .env
api_key = os.getenv("QUANTUM_API")
provider = IBMProvider(token=api_key)
backend = provider.get_backend("ibmq_qasm_simulator")

@app.post("/run-circuit")
async def run_circuit(req: Request):
    data = await req.json()
    n = data.get("qubits", 2)

    qc = QuantumCircuit(n, n)
    qc.h(range(n))
    qc.measure(range(n), range(n))

    job = backend.run(qc)
    result = job.result()
    counts = result.get_counts()

    return {"result": counts}
