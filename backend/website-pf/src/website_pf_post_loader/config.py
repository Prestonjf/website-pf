from os import getenv


class Config:

    def __init__(self):

        self.log_level = getenv('LOG_LEVEL', 'INFO')
        self.aws_region = getenv('AWS_REGION', 'us-east-1')
        self.aws_account_id = getenv('AWS_ACCOUNT_ID', '')
        self.environment = getenv('ENVIRONMENT', 'test')
        self.website_url = getenv('WEBSITE_URL', 'http://localhost:3001/site/0.7.0')
        self.database_url = getenv('DATABASE_URL', 'localhost')
        self.database_schema = getenv('DATABASE_SCHEMA', 'website_pf')
        self.database_username = getenv('DATABASE_USERNAME', '')
        self.database_password = getenv('DATABASE_PASSWORD', '')
        self.s3_website_pf_bucket = getenv('S3_WEBSITE_PF_BUCKET', 'website-pf-test')


config = Config()
