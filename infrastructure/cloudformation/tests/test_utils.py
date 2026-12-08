from aws_cdk import App

from utils import get_stage_environment


def test_get_stage_environment_reads_stage_name_from_app_context():
    app = App(context={"stage_name": "pfrazier-test"})

    stage_name, environment = get_stage_environment(app)

    assert stage_name == "pfrazier-test"
    assert environment.account == "890384337971"
    assert environment.region == "us-east-1"
