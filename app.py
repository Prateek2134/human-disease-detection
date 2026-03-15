from flask import Flask, render_template, request
import joblib
import numpy as np

app = Flask(__name__)

model = joblib.load("model.pkl")

@app.route("/", methods=["GET","POST"])
def index():
    prediction = ""

    if request.method == "POST":

        fever = int(request.form["fever"])
        cough = int(request.form["cough"])
        headache = int(request.form["headache"])
        fatigue = int(request.form["fatigue"])
        body_pain = int(request.form["body_pain"])

        symptoms = np.array([[fever,cough,headache,fatigue,body_pain]])

        prediction = model.predict(symptoms)[0]

    return render_template("index.html", prediction=prediction)

if __name__ == "__main__":
    app.run(debug=True)