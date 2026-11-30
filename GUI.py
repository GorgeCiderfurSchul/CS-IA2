# python -m flask --app GUI:GUI run --debug
import sympy
import matplotlib.pyplot as plt
import numpy as np
import sys
import io
import base64
from sympy.parsing.sympy_parser import standard_transformations, implicit_multiplication_application, convert_xor, parse_expr
print("Python interpreter:", sys.executable)
print("SymPy version:", sympy.__version__)

from flask import Flask, request, render_template, session, jsonify
from matplotlib.figure import Figure

trig_functions_degrees = {
    "sin": lambda x: sympy.sin(x * sympy.pi / 180),
    "cos": lambda x: sympy.cos(x * sympy.pi / 180),
    "tan": lambda x: sympy.tan(x * sympy.pi / 180),
    "ctan": lambda x: sympy.cot(x * sympy.pi / 180)
}

trig_functions_radians = {
    "sin": sympy.sin,
    "cos": sympy.cos,
    "tan": sympy.tan,
    "ctan": sympy.cot
}

trig_functions = trig_functions_radians

transformations = (standard_transformations + (implicit_multiplication_application,) + (convert_xor,))

def solve_expression(unsolved_expression):
    try:
        expression = parse_expr(unsolved_expression, local_dict=trig_functions, transformations=transformations)
        return str(expression.evalf())

    except (SyntaxError, NameError) as error:
        print(error)

def solve_equation(unsolved_equation, args):
    left, right = unsolved_equation.split("=")
    try:
        equation = sympy.Eq(sympy.parse_expr(left, local_dict=trig_functions, transformations=transformations),
                            sympy.parse_expr(right, local_dict=trig_functions, transformations=transformations))
        args = args.replace(",", "").replace(" ", "")

        if len(equation.free_symbols) == 1 or args == "":
            sympy_args = list(equation.free_symbols)

        elif len(args) == 1:
            sympy_args = [sympy.symbols(args)]
        else:
            sympy_args = list(sympy.symbols(args))
        # NEEDS ADDITIONAL WORK TO CHECK IF THERE'S MORE THAN ONE SOLUTION
        if len(sympy.solve((equation), sympy_args)) > 1:
            solved_equation = sympy.solve((equation), sympy_args)

        else:
            equation = equation.evalf()
            solved_equation = sympy.solve((equation), sympy_args)

    except (SyntaxError, NameError, TypeError, AttributeError) as error:
        return str(error)


    # testing block
    print(f"Initial args are:{args}")
    print(f"Sympy args are: {sympy_args}")
    print(str(f"Sliced: {str(solved_equation).strip('[]')}"))
    print(type(solved_equation))

    return str(solved_equation).strip('[]')

def graph(graph_equations, x_label, y_label, x_range, step, color):
    # Create the graph
    fig = Figure()
    ax = fig.subplots()
    
    x_range_start = float(x_range.split(",")[0])
    x_range_stop = float(x_range.split(",")[1])
    error_type = ""
    try:
        # detect x symbols in equation
        x = sympy.symbols("x")
        
        # create a list for range of graph from 0.0 to 10.0 with step 0.1
        x_values = np.arange(x_range_start, x_range_stop + float(step), float(step))
        
        for equation in graph_equations:
            y = parse_expr(equation, local_dict=trig_functions, transformations=transformations)
            # substitute equation for each x value
            y_values = [float(y.subs(x, value)) for value in x_values]
            
            ax.plot(x_values, y_values, color)
            
    except (ValueError, NameError, SyntaxError, TypeError, sympy.SympifyError) as error:
        error_type = error
    
    except:
        error_type = f"Something went wrong, and I don't know what :( Here's error: {error}"

    if error_type != "":
        print(error_type)
        return error_type

    ax.set_xlabel(x_label)
    ax.set_ylabel(y_label)

    # horizontal axis (y-axis)
    ax.axhline(y=0, color="black", linewidth=1)
    # vertical axis (x-axis)
    ax.axvline(x=0, color="black", linewidth=1)
    # turning gridlines on
    ax.grid(True)
    # Creating buffer in memory that can store strings of svg formulas for graph
    image_buffer = io.StringIO()
    # Converting image into SVG format
    fig.savefig(image_buffer, format="svg", bbox_inches="tight")
    # Retrieving the data of image from memory and saving it as a string into data
    data = base64.b64encode(image_buffer.getvalue().encode("utf-8")).decode("ascii")
    # Embedding image into url to use in HTML file
    plot_url = f"data:image/svg+xml;base64,{data}"
    return plot_url

GUI = Flask(__name__)
GUI.secret_key = "Calc-short-for-calculator"
@GUI.route("/", methods=["GET", "POST"])
def render_page():
    return render_template("flask_test.html")

@GUI.route("/angle_switch", methods=["POST"])
def angle_switch():
    angle_unit = request.get_json().get("angle_unit", "") or ""
    global trig_functions

    if angle_unit == "radians":
        trig_functions = trig_functions_degrees
        angle_unit = "degrees"

    elif angle_unit == "degrees":
        trig_functions = trig_functions_radians
        angle_unit = "radians"

    return jsonify({"angle_unit": str(angle_unit)})

@GUI.route("/expression_calculator", methods=["POST"])
def expression_calculator():
    try:
        expression = (request.get_json()).get("expression", "") or ""
        solved_expression = solve_expression(expression)
        print(solved_expression)
        return jsonify({"solved_expression": str(solved_expression)})

    except (KeyError, TypeError, ValueError) as error:
        print(error)
        return jsonify({"solved_expression": str(error)})

@GUI.route("/equation_solver", methods=["POST"])
def equation_solver():
    data = request.get_json()
    equation = data.get("equation", "") or ""
    args = data.get("args", "") or ""
    try:
        solved_equation = solve_equation(equation, args)
        return jsonify({"solved_equation": str(solved_equation)})

    except (KeyError, TypeError, ValueError) as error:
        print(error)
        return jsonify({"solved_equation": str(error)})

@GUI.route("/graph", methods=["POST"])
def return_graph():
    try:
        data = request.get_json()
        graph_equation_list = data.get("graph_equations", []) or []
        graph_color = data.get("graph_color", "") or ""
        graph_options = data.get("graph_options", []) or []
        
        x_label = graph_options[0]["value"] or "X"
        y_label = graph_options[1]["value"] or "Y"
        x_range = graph_options[2]["value"] or "-10.0, 10.0"
        step = graph_options[3]["value"] or "0.1"

        print(graph_options)
        print(x_label, y_label, x_range, step)
    
        
        plot = graph(graph_equation_list, x_label, y_label, x_range, step, graph_color)
            
        return jsonify({"plot": plot})
    except (KeyError, TypeError, ValueError) as error:
        print(error)
        return jsonify({"graph_equation": str(error)})

if __name__ == "__main__":
    GUI.run(debug=True)
