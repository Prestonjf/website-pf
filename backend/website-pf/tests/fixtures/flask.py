from pytest import fixture

from website_pf_api.app import app


@fixture
def flask_request_context():

    def create_request_context(path, data=None, headers=None, method="GET"):
        return app.test_request_context(path=path, data=data, headers=headers, method=method)

    return create_request_context
