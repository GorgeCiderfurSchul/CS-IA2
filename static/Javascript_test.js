// toggle between hiding and showing the dropdown content
function dropdownFunction(dropdownID) {
  document.getElementById(dropdownID).classList.toggle("show");
}

// Close the dropdown menu if the user clicks outside of it
window.onclick = function(event) {
  if (!event.target.closest('.dropdown')) {
    var dropdowns = document.getElementsByClassName("dropdown-content");

    for (let i = 0; i < dropdowns.length; i++) {
      var openDropdown = dropdowns[i];

      if (openDropdown.classList.contains('show')) {
        openDropdown.classList.remove('show');
      }
    }
  }
};

// for all requests to Python
async function sendRequest(route, value) {
  const response = await fetch(route, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(value)
  });

  return await response.json();
}

// for numpad
const numpadBtns = document.querySelectorAll(".num-pad button");
const expressionInput = document.getElementById("expression_input");

numpadBtns.forEach(button => {
  button.addEventListener("click", function() {
      expressionInput.value += this.dataset.value;
      updateExpression()
  });
});

// for expression
let timeout;
expressionInput.addEventListener("input", updateExpression)

async function updateExpression() {
  clearTimeout(timeout);
  timeout = setTimeout(async function () {
    const expression = expressionInput.value;

    if (expression.trim() === "") {
      document.getElementById("solved_expression").textContent = "";
      return;
    }

    console.log(expression);
    const data = await sendRequest("/expression_calculator", {expression: expression});
    console.log(data.solved_expression);
    document.getElementById("solved_expression").textContent = data.solved_expression;
  }, 300);
}


// for equation
const equationInput = document.getElementById("equation_solver_input");
const solveBtn = document.getElementById("equation_solver_button");
const equationArgs = document.getElementById("args_for_equation_solver");

solveBtn.addEventListener("click", solveEquation)

async function solveEquation() {
  const equation = equationInput.value;
  const args = equationArgs.value;
  if (equation.trim() === "") {
      document.getElementById("solved_equation").textContent = "";
      return;
  }

  const data = await sendRequest("/equation_solver", {equation: equation, args: args})
  console.log(data.solved_equation);
  document.getElementById("solved_equation").textContent = data.solved_equation;
}

// for graph
const graphInput = document.getElementById("graph_equation_input");
const graphOptions = document.querySelectorAll(".option-list input");
const graphColor = document.getElementById("graph_color");

graphColor.addEventListener("change", updateGraph);
console.log(graphOptions);

graphInput.addEventListener("input", updateGraph);
graphOptions.forEach(input => {
  input.addEventListener("input", updateGraph);
});

async function updateGraph() {
  clearTimeout(timeout);
  timeout = setTimeout(async function() {

    const graphEquation = graphInput.value;
    const color = graphColor.value;
    const options = [];

    if (graphEquation.trim() === "") {
          document.getElementById("plot_url").src = "";
          return;
    }

    graphOptions.forEach(input => {
      options.push({id: input.id, value: input.value});
    });

    const data = await sendRequest("/graph", {graph_equation: graphEquation, graph_color: color, graph_options: options})
    document.getElementById("plot_url").src = data.plot;
  }, 500);
}

// for angle unit change
const angleBtn = document.getElementById("angle_button");
angleBtn.addEventListener("click", updateAngle);

async function updateAngle() {
  const angle_unit = angleBtn.textContent;
  const data = await sendRequest("/angle_switch", {angle_unit: angle_unit})
  console.log(data.angle_unit);
  angleBtn.textContent = data.angle_unit;
}


