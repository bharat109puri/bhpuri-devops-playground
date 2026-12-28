from fastapi.testclient import TestClient

from app.main import app


def test_workflow_endpoint_returns_grounded_response():
    client = TestClient(app)
    response = client.post('/run', json={'question': 'How does CI work?'})

    assert response.status_code == 200
    assert response.json() == {
        'answer': 'Grounded workflow response — Playground runbook context for: How does CI work?'
    }
