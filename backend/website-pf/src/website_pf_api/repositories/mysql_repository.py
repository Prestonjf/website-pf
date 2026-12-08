import mysql.connector

from website_pf_api.config import config
from website_pf_shared.utils import utils as shared_utils


class MySQLRepository:

    def __init__(self, logger=None):
        self.logger = logger if logger else shared_utils.setup_logging()

    def mysql_select(self, query, params):
        records = []
        self.logger.debug(query)
        self.logger.debug(params)
        try:
            cnx = mysql.connector.connect(
                host=config.database_url,
                database=config.database_schema,
                user=config.database_username,
                password=config.database_password)
            cursor = cnx.cursor(prepared=True)
            cursor.execute(query, params)
            for r in cursor:
                records.append(r)
            cursor.close()
            cnx.close()
            self.logger.debug('Results: %d', len(records))
        except Exception:
            self.logger.error('Error connecting to database', exc_info=True)
        return records
