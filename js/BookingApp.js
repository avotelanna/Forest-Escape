
import { houses } from "./House.js";
import { HouseMap } from "./HouseMap.js";

export class BookingApp {
    constructor() {
        this.houses = houses;
        this.selectedId = null;
        this.bookings = this.loadBookings();

        this.map = new HouseMap(
            document.querySelector("#house-map"),
            id => this.selectHouse(id)
        );

        this.guestsFilter = document.querySelector("#guests-filter");
        this.priceFilter = document.querySelector("#price-filter");
        this.houseList = document.querySelector("#house-list");
        this.houseDetails = document.querySelector("#house-details");
        this.bookingsContainer = document.querySelector("#my-bookings");

        this.init();
    }

    loadBookings() {
        try {
            return JSON.parse(localStorage.getItem("forestEscapeBookings")) || [];
        } catch {
            return [];
        }
    }

    saveBookings() {
        localStorage.setItem(
            "forestEscapeBookings",
            JSON.stringify(this.bookings)
        );
    }

    init() {
        this.guestsFilter.addEventListener("change", () => this.render());
        this.priceFilter.addEventListener("change", () => this.render());

        document.querySelector("#reset-filters").addEventListener("click", () => {
            this.guestsFilter.value = "1";
            this.priceFilter.value = "10000";
            this.render();
        });

        this.render();
        this.renderBookings();
    }

    getHouse(id) {
        return this.houses.find(house => house.id === id);
    }

    isBooked(house) {
        return house.initiallyBooked ||
            this.bookings.some(booking => booking.houseId === house.id);
    }

    getAvailableHouses() {
        const guests = Number(this.guestsFilter.value);
        const price = Number(this.priceFilter.value);

        return this.houses.filter(house =>
            house.capacity >= guests &&
            house.price <= price
        );
    }

    render() {
        const visibleHouses = this.getAvailableHouses();

        if (!visibleHouses.some(house => house.id === this.selectedId)) {
            this.selectedId = null;
            this.renderDetails();
        }

        const housesWithStatus = visibleHouses.map(house => ({
            ...house,
            booked: this.isBooked(house)
        }));

        this.map.render(housesWithStatus, this.selectedId);
        this.renderHouseList(housesWithStatus);

        document.querySelector("#houses-result").textContent =
            `${visibleHouses.length} ${this.getHouseWord(visibleHouses.length)}`;
    }

    getHouseWord(number) {
        if (number % 10 === 1 && number % 100 !== 11) return "вариант";
        if ([2, 3, 4].includes(number % 10) &&
            ![12, 13, 14].includes(number % 100)) return "варианта";
        return "вариантов";
    }

    renderHouseList(housesToShow) {
        this.houseList.innerHTML = "";

        if (housesToShow.length === 0) {
            this.houseList.innerHTML = `
                <p class="no-houses">
                    По выбранным фильтрам домиков не найдено.
                    Попробуй изменить условия поиска.
                </p>
            `;
            return;
        }

        housesToShow.forEach(house => {
            const booked = this.isBooked(house);
            const selected = house.id === this.selectedId;

            const card = document.createElement("button");
            card.type = "button";
            card.className = "house-card";
            card.classList.toggle("active", selected);
            card.classList.toggle("unavailable", booked);
            card.disabled = booked;

            card.innerHTML = `
                <div class="house-card-top">
                    <span class="house-card-number">
                        HOUSE / ${String(house.id).padStart(2, "0")}
                    </span>
                    <span class="house-status ${booked ? "busy" : "free"}">
                        ${booked ? "Занят" : selected ? "Выбран" : "Свободен"}
                    </span>
                </div>

                <div class="house-card-icon">⌂</div>

                <h4>${house.name}</h4>
                <p>${house.capacity} ${this.getGuestWord(house.capacity)}</p>

                <div class="house-card-bottom">
                    <strong>${house.price.toLocaleString("ru-RU")} ₽</strong>
                    <span>/ ночь</span>
                </div>
            `;

            if (!booked) {
                card.addEventListener("click", () => {
                    this.selectHouse(house.id);
                });
            }

            this.houseList.append(card);
        });
    }

    getGuestWord(number) {
        if (number === 1) return "гость";
        if ([2, 3, 4].includes(number)) return "гостя";
        return "гостей";
    }

    selectHouse(id) {
        const house = this.getHouse(id);

        if (!house || this.isBooked(house)) return;

        this.selectedId = id;
        this.render();
        this.renderDetails();

        this.houseDetails.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });
    }

    renderDetails() {
        const house = this.getHouse(this.selectedId);

        if (!house) {
            this.houseDetails.innerHTML = `
                <div class="empty-selection">
                    <span>✳</span>
                    <h3>Выбери свой домик</h3>
                    <p>Нажми на любой свободный дом на карте или в списке.</p>
                </div>
            `;
            return;
        }

        this.houseDetails.innerHTML = `
            <div class="details-content">
                <div class="details-info">
                    <p class="eyebrow">ТВОЙ ВЫБОР / HOUSE ${String(house.id).padStart(2, "0")}</p>
                    <h3>${house.name}</h3>
                    <p>${house.description}</p>

                    <div class="details-features">
                        <span>♧ До ${house.capacity} гостей</span>
                        <span>⌂ ${house.price.toLocaleString("ru-RU")} ₽ / ночь</span>
                    </div>
                </div>

                <form id="booking-form" class="booking-form">
                    <h4>Забронировать домик</h4>

                    <label for="booking-date">Дата заезда</label>
                    <input type="date" id="booking-date" required>

                    <label for="booking-guests">Количество гостей</label>
                    <select id="booking-guests" required>
                        ${Array.from({ length: house.capacity }, (_, i) =>
                            `<option value="${i + 1}">${i + 1}</option>`
                        ).join("")}
                    </select>

                    <label for="booking-nights">Количество ночей</label>
                    <input type="number" id="booking-nights"
                        min="1" max="30" value="1" required>

                    <div class="booking-total">
                        <span>Итого</span>
                        <strong id="booking-total">
                            ${house.price.toLocaleString("ru-RU")} ₽
                        </strong>
                    </div>

                    <button type="submit" class="confirm-booking">
                        Подтвердить бронирование ↗
                    </button>
                </form>
            </div>
        `;

        const form = document.querySelector("#booking-form");
        const dateInput = document.querySelector("#booking-date");
        const nightsInput = document.querySelector("#booking-nights");
        const total = document.querySelector("#booking-total");

        dateInput.min = new Date().toISOString().split("T")[0];

        const updateTotal = () => {
            const nights = Math.min(30, Math.max(1, Number(nightsInput.value) || 1));
            total.textContent =
                (house.price * nights).toLocaleString("ru-RU") + " ₽";
        };

        nightsInput.addEventListener("input", updateTotal);

        form.addEventListener("submit", event => {
            event.preventDefault();

            if (!form.reportValidity()) return;

            if (this.isBooked(house)) return;

            const nights = Number(nightsInput.value);

            if (!Number.isInteger(nights) || nights < 1 || nights > 30) return;

            this.bookings.push({
                id: Date.now(),
                houseId: house.id,
                houseName: house.name,
                date: dateInput.value,
                guests: Number(document.querySelector("#booking-guests").value),
                nights,
                total: house.price * nights
            });

            this.saveBookings();
            this.selectedId = null;

            this.render();
            this.renderDetails();
            this.renderBookings();

            document.querySelector("#bookings").scrollIntoView({
                behavior: "smooth"
            });
        });
    }

    renderBookings() {
        this.bookingsContainer.innerHTML = "";

        if (this.bookings.length === 0) {
            this.bookingsContainer.innerHTML = `
                <p class="bookings-empty">
                    Пока у тебя нет бронирований.
                </p>
            `;
            return;
        }

        this.bookings.forEach(booking => {
            const card = document.createElement("div");
            card.className = "booking-card";

            const date = new Date(booking.date + "T00:00:00")
                .toLocaleDateString("ru-RU");

            card.innerHTML = `
                <div>
                    <p class="eyebrow">ПОДТВЕРЖДЕНО</p>
                    <h3>${booking.houseName}</h3>
                    <p>Заезд: ${date}</p>
                    <p>${booking.guests} ${this.getGuestWord(booking.guests)} · ${booking.nights} ноч.</p>
                </div>

                <div class="booking-card-price">
                    <strong>${booking.total.toLocaleString("ru-RU")} ₽</strong>
                    <button type="button" class="cancel-booking">
                        Отменить бронь
                    </button>
                </div>
            `;

            card.querySelector(".cancel-booking").addEventListener("click", () => {
                this.bookings = this.bookings.filter(item => item.id !== booking.id);
                this.saveBookings();
                this.render();
                this.renderBookings();
            });

            this.bookingsContainer.append(card);
        });
    }
}
