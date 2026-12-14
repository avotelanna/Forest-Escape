
export class HouseMap {
    constructor(container, onSelect) {
        this.container = container;
        this.onSelect = onSelect;
    }

    render(houses, selectedId = null) {
        this.container.innerHTML = "";

        const forest = document.createElement("div");
        forest.className = "map-forest";
        forest.textContent = "ЛЕСНОЙ МАССИВ";
        this.container.append(forest);

        const lake = document.createElement("div");
        lake.className = "map-lake";
        lake.textContent = "ОЗЕРО";
        this.container.append(lake);

        const road = document.createElement("div");
        road.className = "map-road";
        this.container.append(road);

        

        houses.forEach(house => {
            const button = document.createElement("button");
            const isBooked = house.initiallyBooked || house.booked;

            button.type = "button";
            button.className = "map-house";

            if (isBooked) {
                button.classList.add("busy");
            } else if (house.id === selectedId) {
                button.classList.add("selected");
            }

            button.style.left = `${house.x}%`;
            button.style.top = `${house.y}%`;

            button.disabled = isBooked;
            button.setAttribute("aria-label",
                `${house.name}. ${isBooked ? "Занят" : house.id === selectedId ? "Выбран" : "Свободен"}`
            );
            button.setAttribute("aria-pressed", String(house.id === selectedId));

            button.innerHTML = `
                <span class="map-house-icon">⌂</span>
                <span class="map-house-number">${String(house.id).padStart(2, "0")}</span>
            `;

            if (!isBooked) {
                button.addEventListener("click", () => {
                    this.onSelect(house.id);
                });
            }

            this.container.append(button);
        });
    }
}
