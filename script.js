const userId = 1;

fetch(`https://jsonplaceholder.typicode.com/todos?userId=${userId}`)
  .then((response) => {
    if (!response.ok) {
      throw new Error("Не удалось получить ответ от сервера");
    }
    return response.json();
  })
  .then((data) => {
    const toDoData = data;
    const addButton = document.querySelector(".js-add-button");
    const ulList = document.querySelector(".js-todo-ul");
    const toDoInput = document.querySelector(".js-todo-input");

    function renderToDo() {
      ulList.innerHTML = "";
      toDoData.forEach((toDoElements) => {
        const li = document.createElement("li");
        li.textContent = toDoElements.title;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Удалить";
        deleteButton.addEventListener("click", () => {
          if (!confirm("Точно удалить задачу?")) return;
          const taskId = toDoElements.id;

          fetch(`https://jsonplaceholder.typicode.com/todos/${taskId}`, {
            method: "DELETE",
          })
            .then((response) => {
              if (!response.ok) {
                throw new Error("Не удалось получить ответ от сервера");
              }

              const index = toDoData.findIndex((item) => item.id === taskId);
              if (index !== -1) {
                toDoData.splice(index, 1);
              } else {
                console.error("Не удалось удалить ToDo");
              }
            })
            .then(() => renderToDo())
            .catch((e) => {
              console.error("Произошла ошибка: " + e.message);
              alert("К сожалению, произошла ошибка");
            });
        });

        const statusButton = document.createElement("button");
        if (toDoElements.completed) {
          statusButton.textContent = "Открыть вновь";
        } else statusButton.textContent = "Завершить";

        statusButton.addEventListener("click", () => {
          const taskId = toDoElements.id;

          fetch(`https://jsonplaceholder.typicode.com/todos/${taskId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ completed: !toDoElements.completed }),
          })
            .then((response) => {
              if (!response.ok) {
                throw new Error("Не удалось изменить статус ToDo");
              }
              return response.json();
            })
            .then((updatedData) => {
              console.log(updatedData);
              const index = toDoData.findIndex((item) => item.id === taskId);
              if (index !== -1) {
                toDoData[index] = updatedData;
              }
              if (!updatedData.completed) {
                statusButton.textContent = "Завершить";
              } else {
                statusButton.textContent = "Открыть вновь";
              }
            })
            .then(() => renderToDo())
            .catch((e) => {
              console.error("Произошла ошибка: " + e.message);
              alert("К сожалению, произошла ошибка");
            });
        });

        li.append(statusButton, deleteButton);
        ulList.append(li);
      });
    }

    addButton.addEventListener("click", () => {
      if (!toDoInput.value) return;
      fetch("https://jsonplaceholder.typicode.com/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          title: toDoInput.value.trim(),
          completed: false,
        }),
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error("Не удалось получить отправить данные на сервер");
          }
          return response.json();
        })
        .then((newData) => {
          toDoData.push(newData);
          toDoInput.value = "";
        })
        .then(() => renderToDo())
        .catch((e) => {
          console.error("Что-то пошло не так: " + e.message);
          alert("Не удалось выполнить операцию");
        });
    });

    renderToDo();
  })
  .catch((e) => {
    console.log("Что-то пошло не так: " + e.message);
    alert("Не удалось выполнить операцию");
  });
