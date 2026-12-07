import serverless_wsgi
from flask import Flask
from flask_cors import CORS
from flask_talisman import Talisman
from markupsafe import escape
from werkzeug.exceptions import HTTPException

from website_pf_api.decorators.basic_request_logging import basic_request_logging
from website_pf_api.models.common import Error
from website_pf_api.repositories.mysql_repository import MySQLRepository
from website_pf_api.services.post_service import PostService
from website_pf_api.utils.constants import ErrorCode
from website_pf_shared.utils import utils as shared_utils
from website_pf_shared.utils.exceptions import WebsitePfException

app = Flask(__name__)
CORS(app)
Talisman(app)

logger = shared_utils.setup_logging()
mysql_repository = MySQLRepository(logger)
post_service = PostService(logger, mysql_repository)


@app.route('/posts/recent', methods=['GET'])
@basic_request_logging
def get_recent_posts():
    return post_service.get_recent_posts()


@app.route('/posts/search', methods=['GET'])
@basic_request_logging
def search_posts():
    return post_service.search_posts()


@app.route('/posts/tags', methods=['GET'])
@basic_request_logging
def get_tags():
    return post_service.get_tags()


@app.route('/posts/tags/<tag>', methods=['GET'])
@basic_request_logging
def get_tag_posts(tag):
    return post_service.get_tag_posts(escape(tag))


@app.route('/post/<post_name>', methods=['GET'])
@basic_request_logging
def get_post(post_name):
    return post_service.get_post(escape(post_name))


@app.errorhandler(Exception)
def handle_exception(error):
    if isinstance(error, HTTPException):
        return Error(code=str(error.code), message=error.description).to_dict(), error.code

    if isinstance(error, WebsitePfException):
        logger.exception(error.message)
        return Error(code=error.code, message=error.message).to_dict(), 500

    logger.exception("Website Pf Unknown error")
    return Error.from_error_code(ErrorCode.INTERNAL_SERVER_ERROR).to_dict(), 500


def lambda_handler(event, context):
    return serverless_wsgi.handle_request(app, event, context)
