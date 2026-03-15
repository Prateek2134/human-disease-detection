import pandas as pd
from sklearn.tree import DecisionTreeClassifier
import joblib

# load dataset
data = pd.read_csv("dataset.csv")

X = data.drop("disease", axis=1)
y = data["disease"]

# train model
model = DecisionTreeClassifier()
model.fit(X, y)

# save model
joblib.dump(model, "model.pkl")

print("Model trained and saved!")