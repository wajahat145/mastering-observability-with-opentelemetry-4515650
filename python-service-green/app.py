from flask import Flask, request, jsonify
from opentelemetry.instrumentation.flask import FlaskInstrumentor
from pymongo import MongoClient
from opentelemetry import trace

tracer = trace.get_tracer(__name__)

app = Flask(__name__)
FlaskInstrumentor().instrument_app(app)

# MongoDB setup
uri = "mongodb://localhost"
client = MongoClient(uri)
db = client['voting']
votes = db['votes']

print(f"Running in: {__name__}")

@app.route("/", methods=['GET'])
def home():
    choice = request.args.get('choice', default=None, type=str)
    
    if choice:
        # Attribute on the request span: filter traces by vote in Jaeger
        trace.get_current_span().set_attribute("vote.choice", choice)

    if choice == 'clear':
        votes.delete_many({})
    elif choice:
        votes.insert_one({'choice': choice})

    # Custom span; exceptions raised inside it are recorded and mark it as failed
    with tracer.start_as_current_span("count-votes") as span:
        spaces_count = votes.count_documents({'choice': 'spaces'})
        tabs_count = votes.count_documents({'choice': 'tabs'})
        span.set_attributes({"votes.spaces": spaces_count, "votes.tabs": tabs_count})
            
    return jsonify({"spaces": spaces_count, "tabs": tabs_count})

if __name__ == "__main__":
    app.run(debug=True)
