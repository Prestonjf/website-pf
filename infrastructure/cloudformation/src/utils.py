from logging import ERROR, Formatter, Logger, StreamHandler, getLogger
from os import getenv

from aws_cdk import App, CliCredentialsStackSynthesizer, Environment
from aws_cdk.aws_ssm import ParameterTier, StringParameter
from constructs import Construct
from pythonjsonlogger.json import JsonFormatter

logger = None
WORK_DIR = "./requirements"


class CustomSynthesizer(CliCredentialsStackSynthesizer):

    def __init__(self, stage_name: str, project_name: str, bucket_name: str, version: str, stack_name: str):

        if not all([stage_name, project_name, bucket_name, version, stack_name]):
            raise ValueError("All parameters must be provided and non-empty.")

        s3_prefix = f"{stage_name}/{project_name}/{stack_name}/{version}/"

        super().__init__(file_assets_bucket_name=bucket_name, bucket_prefix=s3_prefix, qualifier="")


def get_stack_synthesizer(config, stack_name: str) -> CliCredentialsStackSynthesizer:
    """
    Create and return a CliCredentialsStackSynthesizer for stack synthesis.

    Returns:
        CliCredentialsStackSynthesizer: Configured stack synthesizer using CLI credentials
    """
    return CustomSynthesizer(
        stage_name=config.stage,
        project_name=config.project_name,
        bucket_name=config.deployment_bucket_name,
        version=config.version,
        stack_name=stack_name,
    )


def get_stage_environment(app: App):

    environments = {
        "pfrazier-prod": {"account_id": "890384337971", "region": "us-east-1"},
        "pfrazier-test": {"account_id": "890384337971", "region": "us-east-1"},
        "pfrazier-dev": {"account_id": "890384337971", "region": "us-east-1"},
    }

    stage_name = app.node.try_get_context("stage_name")
    env = environments.get(stage_name)

    if stage_name and env:
        logger.info(f"Found stage '{stage_name}' with environment: {env}")
        return stage_name, Environment(account=env["account_id"], region=env["region"])
    else:
        logger.warning(f"No stage or environment found in context for stage_name '{stage_name}'.")
        return None, None


def update_dictionaries(dict1: dict, dict2: dict) -> dict:

    for key, value in dict2.items():
        if key in dict1 and isinstance(dict1[key], dict) and isinstance(value, dict):
            dict1[key] = update_dictionaries(dict1[key], value)
        else:
            dict1[key] = value
    return dict1


def add_ssm_parameter(
    scope,
    construct_id: str,
    parameter_name: str,
    value: str,
    description: str = "",
    tier: ParameterTier = ParameterTier.STANDARD,
) -> StringParameter:

    if not isinstance(scope, Construct):
        raise ValueError("scope must be a valid CDK Construct")

    if not parameter_name or not value:
        raise ValueError("parameter_name and value must not be empty")

    parameter = StringParameter(
        scope,
        f"{construct_id}Parameter",
        parameter_name=parameter_name,
        string_value=value,
        description=description,
        tier=tier,
    )

    return parameter


def setup_logging(name: str = "website_pf", level: str = None, json_format: bool = True) -> Logger:
    logger_conf = getLogger(name)
    logger_conf.propagate = False
    log_level = level if level else getenv("LOG_LEVEL", "INFO")

    for h in list(logger_conf.handlers):
        logger_conf.removeHandler(h)

    log_handler = StreamHandler()
    if json_format:
        log_handler.setFormatter(
            JsonFormatter(
                ("%(levelname)s %(message)s %(funcName)s %(asctime)s %(exc_info)s %(name)s %(pathname)s %(args)s")
            )
        )
    else:
        log_handler.setFormatter(Formatter("%(asctime)s %(levelname)s %(message)s"))

    logger_conf.addHandler(log_handler)
    logger_conf.setLevel(log_level)

    getLogger("boto3").setLevel(ERROR)
    getLogger("botocore").setLevel(ERROR)
    getLogger("aws_xray_sdk").setLevel(ERROR)
    getLogger("urllib3").setLevel(ERROR)
    getLogger("requests").setLevel(ERROR)
    getLogger("mysql.connector").setLevel(ERROR)

    return logger_conf


logger = setup_logging()
