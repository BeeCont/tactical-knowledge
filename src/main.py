from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
@app.route("/welcome")
def welcome():
    return render_template("welcome.html")

@app.route("/knowledges")
def knowledges():
    return render_template("knowledges.html")

@app.route("/training")
def training():
    return render_template("trainer.html")

if __name__ == "__main__":
    app.run(debug=False)
