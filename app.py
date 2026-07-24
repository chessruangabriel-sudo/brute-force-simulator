"""
app.py
Simulador educacional de força bruta.
Toda a lógica de cálculo roda no client-side (JavaScript);
o Flask apenas serve a página.
"""

from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def index():
    return render_template("index.html")


if __name__ == "__main__":
    app.run(debug=True, port=5000)