from datetime import date
from json import loads, dumps

from flask import Response, request

from website_pf_api.models.post import Author, Post
from website_pf_api.repositories import mysql_repository
from website_pf_api.utils import constants
from website_pf_shared.utils import utils as shared_utils


class PostService:
    def __init__(self, logger=None, mysql_repo=None):
        self.logger = logger if logger else shared_utils.setup_logging()
        self.mysql_repository = mysql_repo if mysql_repo else mysql_repository

    def get_recent_posts(self) -> Response:
        query = "SELECT p.post_name, p.post_url, p.thumbnail_image_path, p.post_html_path, \
        p.post_summary, p.created_date, p.updated_date, a.username, a.display_name, p.meta \
        FROM post p \
        INNER JOIN author a on p.author_id=a.id \
        order by p.created_date desc limit 5"
        params = []
        data = self.mysql_repository.mysql_select(query, params)
        records = self.format_post_list_response(data)
        return Response(
            response=dumps({"posts": records}),
            status=200,
            mimetype=constants.CONTENT_TYPE_JSON,
        )

    def search_posts(self) -> Response:
        query = "SELECT p.post_name, p.post_url, p.thumbnail_image_path, p.post_html_path, \
        p.post_summary, p.created_date, p.updated_date, a.username, a.display_name, p.meta \
        FROM post p \
        INNER JOIN author a on p.author_id=a.id \
        where p.post_name like %s order by p.created_date desc "
        params = [f'%{request.args["q"]}%']
        data = self.mysql_repository.mysql_select(query, params)
        records = self.format_post_list_response(data)
        return Response(
            response=dumps({"posts": records}),
            status=200,
            mimetype=constants.CONTENT_TYPE_JSON,
        )

    def get_tag_posts(self, tag) -> Response:
        query = 'SELECT p.post_name, p.post_url, p.thumbnail_image_path, p.post_html_path, \
        p.post_summary, p.created_date, p.updated_date, a.username, a.display_name, p.meta \
        FROM post p \
        INNER JOIN author a on p.author_id=a.id \
        where JSON_SEARCH(meta->"$.tags", "one", %s) is not null order by p.created_date desc '
        params = [tag]
        data = self.mysql_repository.mysql_select(query, params)
        records = self.format_post_list_response(data)
        return Response(
            response=dumps({"posts": records}),
            status=200,
            mimetype=constants.CONTENT_TYPE_JSON,
        )

    def get_tags(self) -> Response:
        query = "SELECT p.meta FROM post p"
        params = []
        data = self.mysql_repository.mysql_select(query, params)
        tags = self.get_tags_from_posts(data)
        return Response(
            response=dumps({"tags": tags}),
            status=200,
            mimetype=constants.CONTENT_TYPE_JSON,
        )

    def get_post(self, post_name) -> Response:
        sql = (
            "SELECT p.post_name, p.post_url, p.thumbnail_image_path, p.post_html_path, "
            " p.post_summary, p.created_date, p.updated_date, "
            " a.username, a.display_name, p.meta FROM post p "
            " inner join author a on a.id=p.author_id where p.post_url=%s "
        )
        params = [post_name]
        self.logger.info("querying mysql")
        data = self.mysql_repository.mysql_select(sql, params)
        record = self.format_post_response(data[0]).to_dict() if data else Post().to_dict()
        return Response(
            response=dumps(record), status=200, mimetype=constants.CONTENT_TYPE_JSON
        )

    def format_post_list_response(self, data) -> list[dict]:
        return [self.format_post_response(record, include_detail_fields=False).to_dict() for record in data]

    def format_post_response(self, data, include_detail_fields: bool = True) -> Post:
        p = Post()
        p.name = data[0]
        p.id = data[1]
        p.id_name = data[1] if include_detail_fields else ""
        p.primary_image_file = data[2]
        p.primary_image_thumbnail = data[2]
        p.html_file = data[3] if include_detail_fields else ""
        p.summary = data[4]
        p.created_date = data[5].isoformat() if isinstance(data[5], date) else data[5]
        p.updated_date = data[6].isoformat() if isinstance(data[6], date) else data[6]
        p.tags = loads(data[9])["tags"]
        a = Author()
        a.username = data[7] if include_detail_fields else ""
        a.name = data[8]
        p.author = a
        return p

    def get_tags_from_posts(self, data):
        tags = {}
        if data and len(data) > 0:
            for post in data:
                meta = loads(post[0])
                if meta["tags"] and len(meta["tags"]) > 0:
                    for t in meta["tags"]:
                        if t in tags:
                            tags[t] += 1
                        else:
                            tags[t] = 1
        self.logger.debug(tags)
        return tags
