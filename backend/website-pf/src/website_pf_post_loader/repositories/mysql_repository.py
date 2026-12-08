import mysql.connector
from website_pf_shared.utils import utils as shared_utils

from website_pf_post_loader.config import config

logger = shared_utils.setup_logging()


def mysql_select(query, params):
    records = []
    logger.debug(query)
    logger.debug(params)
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
        logger.debug('Results: %d', len(records))
    except Exception:
        logger.error('Error connecting to database', exc_info=True)
    return records


def mysql_modify(query, params, is_update=False):
    ret_val = 0
    logger.debug(query)
    logger.debug(params)
    try:
        cnx = mysql.connector.connect(
            host=config.database_url,
            database=config.database_schema,
            user=config.database_username,
            password=config.database_password)
        cursor = cnx.cursor(buffered=True)
        cursor.execute(query, params)
        cnx.commit()
        ret_val = cursor.rowcount if is_update else cursor.lastrowid
        logger.debug(f'Results: {ret_val}')
    except Exception:
        logger.error('Error connecting to database', exc_info=True)
    finally:
        cursor.close()
        cnx.close()
    return ret_val
