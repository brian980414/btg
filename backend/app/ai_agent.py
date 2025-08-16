from langchain.agents import create_sql_agent
from langchain.agents.agent_toolkits import SQLDatabaseToolkit
from langchain.agents.agent_types import AgentType
from langchain_community.utilities.sql_database import SQLDatabase
from langchain_openai import ChatOpenAI
from dotenv import load_dotenv
import os


load_dotenv()

def get_agent():
    db_uri = os.getenv("SQLALCHEMY_DATABASE_URI")
    db = SQLDatabase.from_uri(db_uri)

    llm = ChatOpenAI(temperature=0, model="gpt-3.5-turbo-0125")
    agent_executor = create_sql_agent(
        llm=llm,
        toolkit=SQLDatabaseToolkit(db=db, llm=llm),
        agent_type=AgentType.OPENAI_FUNCTIONS,
        verbose=True,
    )
    return agent_executor
