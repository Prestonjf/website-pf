from website_pf_shared.utils.exceptions import WebsitePfErrorCode


CONTENT_TYPE_JSON = "application/json"


class ErrorCode(WebsitePfErrorCode):
    POST_NOT_FOUND = "Post not found"
    INTERNAL_SERVER_ERROR = "An unexpected error occurred"
