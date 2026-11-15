from json import loads

from flask import Response, request

from website_pf_api.models.author import Author
from website_pf_api.models.post import Post
from website_pf_api.repositories import mysql_repository
from website_pf_api.utils import constants
from website_pf_shared.utils import utils as shared_utils


class PostService:
    def __init__(self, logger=None, mysql_repo=None):
        self.logger = logger if logger else shared_utils.setup_logging()
        self.mysql_repository = mysql_repo if mysql_repo else mysql_repository

    def get_recent_posts(self) -> Response:
        try:
            query = "SELECT p.post_name, p.post_url, p.thumbnail_image_path, p.post_summary, \
            p.created_date, p.updated_date, a.display_name, p.meta \
            FROM post p \
            INNER JOIN author a on p.author_id=a.id \
            order by p.created_date desc limit 5"
            params = []
            data = self.mysql_repository.mysql_select(query, params)
            records = self.format_posts_response(data)
            return Response(
                response=shared_utils.serialize_reponse({"posts": records}),
                status=200,
                mimetype=constants.CONTENT_TYPE_JSON,
            )
        except Exception:
            self.logger.exception("Error retrieving recent posts")
            return Response(
                response=shared_utils.serialize_reponse({}), status=500, mimetype=constants.CONTENT_TYPE_JSON
            )

    def search_posts(self) -> Response:
        try:
            query = "SELECT p.post_name, p.post_url, p.thumbnail_image_path, p.post_summary, \
            p.created_date, p.updated_date, a.display_name, p.meta \
            FROM post p \
            INNER JOIN author a on p.author_id=a.id \
            where p.post_name like %s order by p.created_date desc "
            params = [f'%{request.args["q"]}%']
            data = self.mysql_repository.mysql_select(query, params)
            records = self.format_posts_response(data)
            return Response(
                response=shared_utils.serialize_reponse({"posts": records}),
                status=200,
                mimetype=constants.CONTENT_TYPE_JSON,
            )
        except Exception:
            self.logger.exception("Error searching posts")
            return Response(
                response=shared_utils.serialize_reponse({}), status=500, mimetype=constants.CONTENT_TYPE_JSON
            )

    def get_tag_posts(self, tag) -> Response:
        try:
            query = 'SELECT p.post_name, p.post_url, p.thumbnail_image_path, p.post_summary, \
            p.created_date, p.updated_date, a.display_name, p.meta \
            FROM post p \
            INNER JOIN author a on p.author_id=a.id \
            where JSON_SEARCH(meta->"$.tags", "one", %s) is not null order by p.created_date desc '
            params = [tag]
            data = self.mysql_repository.mysql_select(query, params)
            records = self.format_posts_response(data)
            return Response(
                response=shared_utils.serialize_reponse({"posts": records}),
                status=200,
                mimetype=constants.CONTENT_TYPE_JSON,
            )
        except Exception:
            self.logger.exception("Error retrieving tag posts")
            return Response(
                response=shared_utils.serialize_reponse({}), status=500, mimetype=constants.CONTENT_TYPE_JSON
            )

    def get_tags(self) -> Response:
        try:
            query = "SELECT p.meta FROM post p"
            params = []
            data = self.mysql_repository.mysql_select(query, params)
            tags = self.get_tags_from_posts(data)
            return Response(
                response=shared_utils.serialize_reponse({"tags": tags}),
                status=200,
                mimetype=constants.CONTENT_TYPE_JSON,
            )
        except Exception:
            self.logger.exception("Error retrieving tags")
            return Response(
                response=shared_utils.serialize_reponse({}), status=500, mimetype=constants.CONTENT_TYPE_JSON
            )

    def get_post(self, post_name) -> Response:
        try:
            sql = (
                "SELECT p.post_name, p.post_url, p.thumbnail_image_path, p.post_html_path, "
                " p.post_summary, p.created_date, p.updated_date, "
                " a.username, a.display_name, p.meta FROM post p "
                " inner join author a on a.id=p.author_id where p.post_url=%s "
            )
            params = [post_name]
            self.logger.info("querying mysql")
            data = self.mysql_repository.mysql_select(sql, params)
            record: Post = self.format_single_post_response(data)
            return Response(
                response=shared_utils.serialize_reponse(record), status=200, mimetype=constants.CONTENT_TYPE_JSON
            )
        except Exception:
            self.logger.exception("Error retrieving post")
            return Response(
                response=shared_utils.serialize_reponse({}), status=500, mimetype=constants.CONTENT_TYPE_JSON
            )

    def format_posts_response(self, data):
        posts = []
        for d in data:
            p = Post()
            p.name = d[0]
            p.id = d[1]
            p.primaryImageFile = d[2]
            p.primaryImageThumbnail = d[2]
            p.htmlFile = ""
            p.summary = d[3]
            p.createdDate = d[4]
            p.updatedDate = d[5]
            p.tags = loads(d[7])["tags"]
            a = Author()
            a.name = d[6]
            p.author = a
            posts.append(p)
        return posts

    def format_single_post_response(self, data) -> Post:
        p = Post()
        if data and len(data) > 0:
            d = data[0]
            p.name = d[0]
            p.id = d[1]
            p.idName = d[1]
            p.primaryImageFile = d[2]
            p.primaryImageThumbnail = d[2]
            p.htmlFile = d[3]
            p.summary = d[4]
            p.createdDate = d[5]
            p.updatedDate = d[6]
            p.tags = loads(d[9])["tags"]
            a = Author()
            a.username = d[7]
            a.name = d[8]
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
