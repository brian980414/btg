from functools import lru_cache
from pymongo import MongoClient, ASCENDING, DESCENDING
from os import getenv

@lru_cache
def get_mongo_client() -> MongoClient:
    uri = getenv("MONGO_URI", "mongodb://localhost:27017")
    return MongoClient(uri)

def get_tx_collection():
    dbname = getenv("MONGO_DB", "btg")
    colname = getenv("MONGO_TX_COLLECTION", "transactions")
    client = get_mongo_client()
    db = client[dbname]
    col = db[colname]

    col.create_index([("client_id", ASCENDING), ("created_at", DESCENDING)])
    col.create_index("event_id", unique=True)
    return col
