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
const graphList = document.getElementById("graph_input_list")
const graphInputs = document.querySelectorAll(".graph_equation_input_list input");

const graphOptions = document.querySelectorAll(".graph-option-list input");
const graphColor = document.getElementById("graph_color");

console.log(graphOptions);

// to plot more than 1 graph
function addGraphInput() {
  const newLi = document.createElement("li")
  const newInput = document.createElement("input");
  const newLabel = document.createElement("label")
  let i = document.querySelectorAll(".graph_equation_input").length + 1;
  
  newLabel.innerHTML = "f(x)=";
  newLabel.classList.add("graph_equation_input");
  newLabel.id = `graph_label_${i}`;
  
  newInput.type = "text";
  newInput.id = `graph_input_${i}`
  newInput.placeholder = "Enter your graph equation";
  newInput.classList.add("graph_equation_input");
  
  newLabel.htmlFor = newInput.id;

  newInput.addEventListener("input", updateGraph);
  
  newInput.addEventListener("keyup", function(event) {
    if (event.key == "Enter") {
      addGraphInput();
    }
  });
  newLi.appendChild(newLabel);
  newLi.appendChild(newInput);
  graphList.appendChild(newLi);
  
  newInput.focus();
}

// adds input listeners to initial equation field
graphInputs.forEach(input => {
    input.addEventListener("input", updateGraph);

    input.addEventListener("keyup", function(event) {
        if (event.key === "Enter") {
            addGraphInput();
        }
    });
});


// adds event listeners to graph options
graphOptions.forEach(input => {
  input.addEventListener("input", updateGraph);
});

// adds event listener to graph color
graphColor.addEventListener("change", updateGraph);

async function updateGraph() {
  clearTimeout(timeout);
  timeout = setTimeout(async function() {
    const graphEquations = [];
    const options = [];
    const color = graphColor.value;
    const graphInputs = document.querySelectorAll(".graph_equation_input_list input");
    
    graphInputs.forEach(input => {
      if (input.value.trim() !== "") {
        graphEquations.push(input.value);
      }
    });

    if (graphEquations.length === 0) {
      document.getElementById("plot_url").src = "";
      console.log("graphEquations list is empty")
      return;
    }

    graphOptions.forEach(input => {
      options.push({id: input.id, value: input.value});
    });
    console.log(options)
    const data = await sendRequest("/graph", {graph_equations: graphEquations, graph_color: color, graph_options: options});
    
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

graphInput.addEventListener("keyup", function(event){
  if (event.key == "Enter") {
    addInput
  }
});

function addInput() {

}

