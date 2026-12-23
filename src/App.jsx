


import { useEffect, useMemo, useState } from "react";
import ChatAssistant from "./components/ChatAssistant";
import RestaurantList from "./components/RestaurantList";
import {
  authApi,
  restaurantApi,
  foodApi,
  orderApi,
  paymentApi,
  getErrorMessage
} from "./api";

const sampleRestaurants = [
  {
    id: 1,
    name: "Spice Garden",
    cuisine: "Indian • Biryani • North Indian",
    rating: 4.6,
    deliveryTime: "25-35 min",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900"
  },
  {
    id: 2,
    name: "Pizza Corner",
    cuisine: "Pizza • Italian • Fast Food",
    rating: 4.4,
    deliveryTime: "20-30 min",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900"
  },
  {
    id: 3,
    name: "Green Bowl",
    cuisine: "Healthy • Salads • Bowls",
    rating: 4.5,
    deliveryTime: "20-25 min",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=900"
  }
];

const sampleFoods = [
  {
    id: 101,
    name: "Chicken Biryani",
    description: "Aromatic basmati rice with flavorful chicken.",
    price: 220,
    category: "Biryani",
    restaurantId: 1,
    imageUrl: "https://images.unsplash.com/photo-1563379091339-03246963d96c?w=800"
  },
  {
    id: 102,
    name: "Paneer Butter Masala",
    description: "Paneer in a rich creamy tomato gravy.",
    price: 190,
    category: "Indian",
    restaurantId: 1,
    imageUrl: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=800"
  },
  {
    id: 103,
    name: "Margherita Pizza",
    description: "Classic pizza with mozzarella and basil.",
    price: 249,
    category: "Pizza",
    restaurantId: 2,
    imageUrl: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800"
  },
  {
    id: 104,
    name: "Veggie Supreme",
    description: "Loaded with fresh vegetables and cheese.",
    price: 329,
    category: "Pizza",
    restaurantId: 2,
    imageUrl: "https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=800"
  },
  {
    id: 105,
    name: "Avocado Salad",
    description: "Fresh greens, avocado and a light dressing.",
    price: 179,
    category: "Healthy",
    restaurantId: 3,
    imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800"
  },
  {
    id: 106,
    name: "Grilled Sandwich",
    description: "Toasted sandwich with fresh vegetables.",
    price: 129,
    category: "Snacks",
    restaurantId: 3,
    imageUrl: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=800"
  }
];

const emptyFoodForm = {
  name: "",
  description: "",
  category: "",
  price: "",
  imageUrl: "",
  restaurantId: "",
  available: true
};

const money = (value) => `₹${Number(value || 0).toFixed(0)}`;

const asArray = (data) =>
  Array.isArray(data)
    ? data
    : data?.content ||
      data?.data ||
      data?.restaurants ||
      data?.foods ||
      data?.orders ||
      [];

const normalizeRole = (role) =>
  String(role || "")
    .replace(/^ROLE_/i, "")
    .toUpperCase();

function App() {
  const [page, setPage] = useState("home");
const [restaurants, setRestaurants] = useState([]);
const [foods, setFoods] = useState([]);
  const [cart, setCart] = useState([]);

  const [user, setUser] = useState(null);
  const [token, setToken] = useState(
    localStorage.getItem("food_token")
  );

  const [imageFile, setImageFile] = useState(null);
const [imagePreview, setImagePreview] = useState("");
  const [orders, setOrders] = useState([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [authMode, setAuthMode] = useState("login");
  const [showAuth, setShowAuth] = useState(false);

  const [loading, setLoading] = useState(false);

  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("success");

  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: ""
  });

  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD");

  // ADMIN STATES
  const [foodForm, setFoodForm] = useState(emptyFoodForm);
  const [editingFoodId, setEditingFoodId] = useState(null);

  const isAdmin = normalizeRole(user?.role) === "ADMIN";

  const categories = [
    "All",
    ...new Set(foods.map((food) => food.category).filter(Boolean))
  ];

  const filteredFoods = useMemo(
    () =>
      foods.filter((food) => {
        const matchesSearch = `${food.name || ""} ${
          food.description || ""
        }`
          .toLowerCase()
          .includes(search.toLowerCase());

        const matchesCategory =
          category === "All" || food.category === category;

        return matchesSearch && matchesCategory;
      }),
    [foods, search, category]
  );

  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const subtotal = cart.reduce(
    (sum, item) => sum + Number(item.price || 0) * item.quantity,
    0
  );

  const deliveryFee = subtotal > 0 ? 30 : 0;
  const total = subtotal + deliveryFee;

  function handleFoodImageChange(event) {
  const file = event.target.files?.[0];

  if (!file) return;

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  if (!allowedTypes.includes(file.type)) {
    notify("Choose a JPG, PNG or WEBP image.", "danger");
    event.target.value = "";
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    notify("Image must be 5 MB or smaller.", "danger");
    event.target.value = "";
    return;
  }

  setImageFile(file);
  setImagePreview(URL.createObjectURL(file));
}

  function notify(message, type = "success") {
    setNotice(message);
    setNoticeType(type);

    window.setTimeout(() => {
      setNotice("");
    }, 3500);
  }

  useEffect(() => {
    loadCatalog();

    if (token) {
      loadProfile();
    }
    // Initial application load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  // Release temporary image preview URLs when the preview changes or component unmounts.
  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  
async function loadCatalog() {
  // Load restaurants independently
  try {
    const restaurantResponse = await restaurantApi.list();

    const restaurantData = asArray(restaurantResponse.data);

    console.log("Restaurants received:", restaurantData);

    setRestaurants(restaurantData);
  } catch (error) {
    console.error("Restaurant loading failed:", error);
    setRestaurants([]);
  }

  // Load foods independently
  try {
    const foodResponse = await foodApi.list();

    const foodData = asArray(foodResponse.data);

    console.log("Foods received:", foodData);

    setFoods(foodData);
  } catch (error) {
    console.error("Food loading failed:", error);
    setFoods([]);
  }
}


  async function loadProfile() {
    try {
      const response = await authApi.me();

      const profile = response.data?.user || response.data;

      setUser(profile);
    } catch (error) {
      console.error("Profile loading failed:", error);

      localStorage.removeItem("food_token");
      setToken(null);
      setUser(null);
    }
  }

  // ADD FOOD TO CART
  function addToCart(food) {
    setCart((current) => {
      const id = food.id ?? food.foodId;

      const found = current.find((item) => item.id === id);

      if (found) {
        return current.map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...current,
        {
          id,
          name: food.name || food.foodName || "Food item",
          price: Number(food.price || food.foodPrice || 0),
          image:
            food.imageUrl ||
            food.image ||
            food.imageurl ||
            sampleFoods[0].imageUrl,
          quantity: 1
        }
      ];
    });

    notify("Added to cart");
  }

  function changeQuantity(id, amount) {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  // LOGIN AND SIGNUP
  async function submitAuth(event) {
    event.preventDefault();

    setLoading(true);

    try {
      if (authMode === "signup") {
        await authApi.register(authForm);

        notify("Account created. Please log in.");

        setAuthMode("login");

        setAuthForm({
          name: "",
          email: authForm.email,
          password: "",
          phone: ""
        });
      } else {
        const response = await authApi.login({
          email: authForm.email,
          password: authForm.password
        });

        const receivedToken =
          response.data?.token ||
          response.data?.accessToken ||
          response.data?.jwt;

        if (!receivedToken) {
          throw new Error(
            "Login response did not contain a token."
          );
        }

        localStorage.setItem("food_token", receivedToken);
        setToken(receivedToken);

        // User Service returns id, name, email and role
        // directly at the top level.
        const loggedInUser =
          response.data?.user || {
            id: response.data?.id,
            name: response.data?.name || authForm.email,
            email: response.data?.email || authForm.email,
            role: response.data?.role || "CUSTOMER"
          };

        setUser(loggedInUser);
        setShowAuth(false);

        setAuthForm({
          name: "",
          email: "",
          password: "",
          phone: ""
        });

        if (normalizeRole(loggedInUser.role) === "ADMIN") {
          setPage("admin");
          notify("Admin login successful");
        } else {
          setPage("home");
          notify("Login successful");
        }

        // Refresh profile from User Service.
        try {
          const profileResponse = await authApi.me();
          setUser(
            profileResponse.data?.user || profileResponse.data
          );
        } catch (profileError) {
          console.error("Profile refresh failed:", profileError);
        }
      }
    } catch (error) {
      notify(getErrorMessage(error), "danger");
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    // Remove the saved JWT so future API requests are unauthenticated.
    localStorage.removeItem("food_token");

    setToken(null);
    setUser(null);
    setOrders([]);
    setAuthMode("login");
    setShowAuth(false);
    setPage("home");

    setAuthForm({
      name: "",
      email: "",
      password: "",
      phone: ""
    });

    notify("Logged out successfully");
  }

  // CUSTOMER ORDERS
  async function loadOrders() {
    if (!token) {
      setAuthMode("login");
      setShowAuth(true);
      return;
    }

    const userId = user?.id || user?.userId;

    if (!userId) {
      notify("User ID not found. Please log in again.", "danger");
      return;
    }

    setLoading(true);

    try {
      const response = await orderApi.listMine(userId);

      setOrders(asArray(response.data));
      setPage("orders");
    } catch (error) {
      notify(
        "Could not load orders: " + getErrorMessage(error),
        "danger"
      );
    } finally {
      setLoading(false);
    }
  }

  async function placeOrder() {
    if (!token) {
      setAuthMode("login");
      setShowAuth(true);
      notify("Please log in to place your order", "warning");
      return;
    }

    if (!cart.length) {
      notify("Your cart is empty", "warning");
      return;
    }

    if (!address.trim()) {
      notify("Please enter your delivery address", "warning");
      return;
    }

    const userId = user?.id || user?.userId;

    if (!userId) {
      notify("User ID not found. Please log in again.", "danger");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        userId,
        deliveryAddress: address,
        items: cart.map((item) => ({
          foodId: item.id,
          foodName: item.name,
          quantity: item.quantity,
          price: item.price
        }))
      };

      const response = await orderApi.create(payload);
      const order = response.data;

      if (paymentMethod !== "COD" && (order?.id || order?.orderId)) {
        await paymentApi.pay({
          orderId: order.id || order.orderId,
          amount: total,
          paymentMethod
        });
      }

      setCart([]);
      setAddress("");

      notify("Order placed successfully!");

      if (order) {
        setOrders((current) => [order, ...current]);
      }

      setPage("orders");
    } catch (error) {
      notify(
        "Order failed: " + getErrorMessage(error),
        "danger"
      );
    } finally {
      setLoading(false);
    }
  }

  // ADMIN: RESET FORM
function resetFoodForm() {
  setFoodForm(emptyFoodForm);
  setEditingFoodId(null);
  setImageFile(null);
  setImagePreview("");
}

  // ADMIN: ADD OR UPDATE FOOD
  async function saveFood(event) {
  event.preventDefault();

  if (!isAdmin) {
    notify("Only administrators can manage food.", "danger");
    return;
  }

  if (!foodForm.restaurantId) {
    notify("Please select a restaurant.", "warning");
    return;
  }

  if (
    !foodForm.name.trim() ||
    !foodForm.category.trim() ||
    !Number.isFinite(Number(foodForm.price)) ||
    Number(foodForm.price) <= 0
  ) {
    notify("Enter valid food details and price.", "warning");
    return;
  }

  setLoading(true);

  try {
    let uploadedImageUrl = foodForm.imageUrl.trim();

    // First upload the selected image.
    if (imageFile) {
      const formData = new FormData();
      formData.append("file", imageFile);

      const uploadResponse = await foodApi.uploadImage(formData);

      uploadedImageUrl = uploadResponse.data.imageUrl;
    }

    // Then save the food record with its image URL.
    const payload = {
      name: foodForm.name.trim(),
      description: foodForm.description.trim(),
      category: foodForm.category.trim(),
      price: Number(foodForm.price),
      imageUrl: uploadedImageUrl,
      restaurantId: Number(foodForm.restaurantId),
      available: Boolean(foodForm.available)
    };

    if (editingFoodId !== null) {
      await foodApi.update(editingFoodId, payload);
      notify("Food updated successfully!");
    } else {
      await foodApi.create(payload);
      notify("Food added successfully!");
    }

    resetFoodForm();
    await loadCatalog();

  } catch (error) {
    notify(
      "Could not save food: " + getErrorMessage(error),
      "danger"
    );
  } finally {
    setLoading(false);
  }
}

  // ADMIN: EDIT FOOD
 function editFood(food) {
  if (!isAdmin) return;

  setEditingFoodId(food.id ?? food.foodId);

  const existingImage =
    food.imageUrl || food.image || food.imageurl || "";

  setFoodForm({
    name: food.name || food.foodName || "",
    description: food.description || "",
    category: food.category || "",
    price: food.price ?? food.foodPrice ?? "",
    imageUrl: existingImage,
    restaurantId: food.restaurantId ?? "",
    available: food.available ?? true
  });

  setImageFile(null);
  setImagePreview(existingImage);

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

  // ADMIN: DELETE FOOD
  async function deleteFood(id) {
    if (!isAdmin) {
      notify("Only administrators can delete food.", "danger");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this food item?"
    );

    if (!confirmed) return;

    setLoading(true);

    try {
      await foodApi.delete(id);

      setFoods((current) =>
        current.filter(
          (food) => (food.id ?? food.foodId) !== id
        )
      );

      if (editingFoodId === id) {
        resetFoodForm();
      }

      notify("Food deleted successfully!");
    } catch (error) {
      notify(
        "Could not delete food: " + getErrorMessage(error),
        "danger"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell">

      {/* NAVBAR */}
      <nav className="navbar navbar-expand-lg navbar-light bg-white sticky-top shadow-sm">
        <div className="container">

          <button
            className="navbar-brand brand-button"
            onClick={() => setPage("home")}
          >
            <span className="brand-mark">
              <i className="bi bi-egg-fried" />
            </span>
            Foodie<span className="brand-dot">.</span>
          </button>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#mainNav"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="mainNav">

            <div className="navbar-nav mx-auto gap-lg-3">

              <button
                className={`nav-link ${page === "home" ? "active" : ""}`}
                onClick={() => setPage("home")}
              >
                Home
              </button>

              <button
                className={`nav-link ${page === "menu" ? "active" : ""}`}
                onClick={() => setPage("menu")}
              >
                Explore Food
              </button>

              <button
                className="nav-link"
                onClick={loadOrders}
              >
                My Orders
              </button>

              {isAdmin && (
                <button
                  className={`nav-link ${
                    page === "admin" ? "active" : ""
                  }`}
                  onClick={() => setPage("admin")}
                >
                  <i className="bi bi-speedometer2 me-1" />
                  Admin Dashboard
                </button>
              )}

            </div>

            <div className="nav-actions d-flex align-items-center gap-2">

              <button
                className="btn btn-cart position-relative"
                onClick={() => setPage("cart")}
                aria-label="Open cart"
              >
                <i className="bi bi-bag fs-5" />

                {cartCount > 0 && (
                  <span className="cart-badge">
                    {cartCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                className="btn btn-orange rounded-pill px-4"
                onClick={() => {
                  setAuthMode("login");
                  setShowAuth(true);
                }}
              >
                Login
              </button>

              {(user || token) && (
                <>
                  <button
                    type="button"
                    className="btn btn-outline-dark rounded-pill px-3"
                    onClick={() => setPage("profile")}
                    title="My profile"
                  >
                    <i className="bi bi-person-circle me-1" />
                    {user?.name || "Profile"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger rounded-pill px-4"
                    onClick={logout}
                  >
                    <i className="bi bi-box-arrow-right me-2" />
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* NOTIFICATION */}
      {notice && (
        <div
          className={`alert alert-${noticeType} alert-floating shadow`}
          role="alert"
        >
          {notice}
        </div>
      )}

      <main>

        {/* HOME PAGE */}
        {page === "home" && (
          <>
            <section className="hero-section">
              <div className="container hero-content">

                <div className="row align-items-center g-5">

                  <div className="col-lg-6">

                    <span className="eyebrow">
                      <i className="bi bi-lightning-charge-fill me-2" />
                      Fresh food, fast delivery
                    </span>

                    <h1>
                      Good food.<br />
                      <span>Good mood.</span>
                    </h1>

                    <p className="hero-copy">
                      Discover delicious meals from your favourite
                      restaurants and get them delivered right to
                      your door.
                    </p>

                    <div className="hero-buttons">

                      <button
                        className="btn btn-orange btn-lg rounded-pill px-4"
                        onClick={() => setPage("menu")}
                      >
                        Order now
                        <i className="bi bi-arrow-right ms-2" />
                      </button>

                      <button
                        className="btn btn-outline-dark btn-lg rounded-pill px-4"
                        onClick={() =>
                          document
                            .getElementById("restaurants")
                            ?.scrollIntoView({ behavior: "smooth" })
                        }
                      >
                        View restaurants
                      </button>

                    </div>

                    <div className="hero-stats">
                      <div>
                        <strong>30 min</strong>
                        <small>Average delivery</small>
                      </div>

                      <div>
                        <strong>4.8/5</strong>
                        <small>Customer rating</small>
                      </div>

                      <div>
                        <strong>Fresh</strong>
                        <small>Made with care</small>
                      </div>
                    </div>

                  </div>

                  <div className="col-lg-6">

                    <div className="hero-image-wrap">

                      <img
                        src="https://images.unsplash.com/photo-1547592180-85f173990554?w=1100"
                        alt="Fresh food bowl"
                        className="hero-image"
                      />

                      <div className="floating-note">
                        <span className="note-icon">
                          <i className="bi bi-star-fill" />
                        </span>

                        <div>
                          <strong>Top rated meals</strong>
                          <small>Loved by foodies</small>
                        </div>
                      </div>

                      <div className="hero-orange-circle" />

                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="section-space" id="restaurants">

              <div className="container">

                <div className="section-heading">
                  <div>
                    <span className="eyebrow">Discover places</span>
                    <h2>Popular restaurants</h2>
                  </div>

                  <button
                    className="text-link"
                    onClick={() => setPage("menu")}
                  >
                    Explore all
                    <i className="bi bi-arrow-right" />
                  </button>
                </div>

                <div className="row g-4">

                  {restaurants.slice(0, 6).map((restaurant, index) => (
                    <div
                      className="col-md-6 col-lg-4"
                      key={restaurant.id ?? index}
                    >
                      <article className="restaurant-card">

                        <img
                          src={
                            restaurant.image ||
                            restaurant.imageUrl ||
                            sampleRestaurants[index % 3].image
                          }
                          alt={restaurant.name}
                        />

                        <div className="restaurant-info">

                          <div className="d-flex justify-content-between align-items-start">
                            <h5>
                              {restaurant.name ||
                                restaurant.restaurantName}
                            </h5>

                            <span className="rating">
                              <i className="bi bi-star-fill" />
                              {restaurant.rating || "4.5"}
                            </span>
                          </div>

                          <p>
                            {restaurant.cuisine ||
                              restaurant.description ||
                              "Fresh and delicious food"}
                          </p>

                          <div className="muted-line">
                            <i className="bi bi-clock me-2" />
                            {restaurant.deliveryTime || "25-35 min"}
                            <span> • </span>
                            Free delivery on selected orders
                          </div>

                        </div>
                      </article>
                    </div>
                  ))}

                </div>
              </div>
            </section>

            <FoodSection
              foods={foods.slice(0, 3)}
              addToCart={addToCart}
              onExplore={() => setPage("menu")}
            />
          </>
        )}

        {/* MENU PAGE */}
        {page === "menu" && (
          <section className="section-space page-min-height">

            <div className="container">

              <div className="section-heading">
                <div>
                  <span className="eyebrow">Made fresh for you</span>
                  <h2>Explore our menu</h2>
                </div>
              </div>

              <div className="search-row">

                <div className="search-box">
                  <i className="bi bi-search" />

                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search dishes..."
                  />
                </div>

                <div className="category-pills">

                  {categories.map((item) => (
                    <button
                      key={item}
                      className={`category-pill ${
                        category === item ? "selected" : ""
                      }`}
                      onClick={() => setCategory(item)}
                    >
                      {item}
                    </button>
                  ))}

                </div>
              </div>

              <div className="row g-4 mt-2">

                {filteredFoods.map((food, index) => (
                  <div
                    className="col-sm-6 col-lg-4"
                    key={food.id ?? food.foodId ?? index}
                  >
                    <FoodCard
                      food={food}
                      onAdd={addToCart}
                    />
                  </div>
                ))}

              </div>

              {!filteredFoods.length && (
                <div className="empty-state">
                  <i className="bi bi-search" />
                  <h4>No dishes found</h4>
                  <p>Try another search or category.</p>
                </div>
              )}

            </div>
          </section>
        )}

        {/* ADMIN DASHBOARD */}
        {page === "admin" && (
          <section className="section-space page-min-height">

            <div className="container">

              {!isAdmin ? (
                <div className="alert alert-danger">
                  You are not authorized to access the Admin Dashboard.
                </div>
              ) : (
                <>
                  <div className="section-heading">
                    <div>
                      <span className="eyebrow">Administration</span>
                      <h2>Admin Dashboard</h2>
                      <p className="text-muted">
                        Manage your restaurant food items.
                      </p>
                    </div>
                  </div>

                  {/* ADD / EDIT FOOD FORM */}
                  <div className="card shadow-sm border-0 mb-5">
                    <div className="card-body p-4">

                      <h4 className="mb-4">
                        {editingFoodId !== null
                          ? "Update Food"
                          : "Add New Food"}
                      </h4>

                      <form onSubmit={saveFood}>

                        <div className="row g-3">

                          <div className="col-md-6">
                            <label className="form-label">
                              Food Name
                            </label>

                            <input
                              type="text"
                              className="form-control"
                              placeholder="Enter food name"
                              required
                              value={foodForm.name}
                              onChange={(event) =>
                                setFoodForm({
                                  ...foodForm,
                                  name: event.target.value
                                })
                              }
                            />
                          </div>

                          <div className="col-md-6">
                            <label className="form-label">
                              Category
                            </label>

                            <input
                              type="text"
                              className="form-control"
                              placeholder="Example: Biryani, Pizza"
                              required
                              value={foodForm.category}
                              onChange={(event) =>
                                setFoodForm({
                                  ...foodForm,
                                  category: event.target.value
                                })
                              }
                            />
                          </div>

                          <div className="col-md-6">
                            <label className="form-label">
                              Price (₹)
                            </label>

                            <input
                              type="number"
                              className="form-control"
                              placeholder="Enter price"
                              min="1"
                              step="0.01"
                              required
                              value={foodForm.price}
                              onChange={(event) =>
                                setFoodForm({
                                  ...foodForm,
                                  price: event.target.value
                                })
                              }
                            />
                          </div>

                          <div className="col-md-6">
                            <label className="form-label">
                              Restaurant
                            </label>

                            <select
                              className="form-select"
                              required
                              value={foodForm.restaurantId}
                              onChange={(event) =>
                                setFoodForm({
                                  ...foodForm,
                                  restaurantId: event.target.value
                                })
                              }
                            >
                              <option value="">
                                Select restaurant
                              </option>

                              {restaurants.map((restaurant) => (
                                <option
                                  key={restaurant.id ?? restaurant.restaurantId}
                                  value={restaurant.id ?? restaurant.restaurantId}
                                >
                                  {restaurant.name ||
                                    restaurant.restaurantName}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="col-12">
                            <label className="form-label">
                              Description
                            </label>

                            <textarea
                              className="form-control"
                              rows="3"
                              placeholder="Enter food description"
                              value={foodForm.description}
                              onChange={(event) =>
                                setFoodForm({
                                  ...foodForm,
                                  description: event.target.value
                                })
                              }
                            />
                          </div>

                          <div className="col-12">
                            <label className="form-label">Choose Food Image</label>
                            <input
                              type="file"
                              className="form-control"
                              accept="image/png,image/jpeg,image/webp"
                              onChange={handleFoodImageChange}
                            />
                            <small className="text-muted">JPG, PNG or WEBP. Maximum size: 5 MB.</small>

                            {imagePreview && (
                              <div className="mt-3">
                                <img
                                  src={imagePreview}
                                  alt="Food preview"
                                  style={{
                                    width: "160px",
                                    height: "120px",
                                    objectFit: "cover",
                                    borderRadius: "10px"
                                  }}
                                />
                              </div>
                            )}

                            <label className="form-label mt-3">Or use an Image URL</label>
                            <input
                              type="url"
                              className="form-control"
                              placeholder="https://example.com/food.jpg"
                              value={foodForm.imageUrl}
                              onChange={(event) => {
                                setFoodForm({ ...foodForm, imageUrl: event.target.value });
                                if (!imageFile) setImagePreview(event.target.value);
                              }}
                            />
                          </div>

                          <div className="col-12">
                            <div className="form-check">
                              <input
                                id="foodAvailable"
                                type="checkbox"
                                className="form-check-input"
                                checked={foodForm.available}
                                onChange={(event) =>
                                  setFoodForm({
                                    ...foodForm,
                                    available: event.target.checked
                                  })
                                }
                              />

                              <label
                                className="form-check-label"
                                htmlFor="foodAvailable"
                              >
                                Available for customers
                              </label>
                            </div>
                          </div>

                          <div className="col-12 d-flex gap-2 flex-wrap">

                            <button
                              type="submit"
                              className="btn btn-orange rounded-pill px-4"
                              disabled={loading}
                            >
                              {loading
                                ? "Please wait..."
                                : editingFoodId !== null
                                ? "Update Food"
                                : "Add Food"}
                            </button>

                            {editingFoodId !== null && (
                              <button
                                type="button"
                                className="btn btn-outline-secondary rounded-pill px-4"
                                onClick={resetFoodForm}
                              >
                                Cancel Edit
                              </button>
                            )}

                          </div>

                        </div>
                      </form>
                    </div>
                  </div>

                  {/* FOOD MANAGEMENT TABLE */}
                  <div className="card shadow-sm border-0">

                    <div className="card-body p-4">

                      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
                        <h4 className="mb-0">Manage Food Items</h4>

                        <button
                          className="btn btn-outline-dark rounded-pill"
                          onClick={loadCatalog}
                          disabled={loading}
                        >
                          <i className="bi bi-arrow-clockwise me-1" />
                          Refresh
                        </button>
                      </div>

                      <div className="table-responsive">

                        <table className="table table-hover align-middle">

                          <thead>
                            <tr>
                              <th>Image</th>
                              <th>Name</th>
                              <th>Category</th>
                              <th>Price</th>
                              <th>Restaurant ID</th>
                              <th>Availability</th>
                              <th>Actions</th>
                            </tr>
                          </thead>

                          <tbody>

                            {foods.map((food, index) => {
                              const id = food.id ?? food.foodId;

                              return (
                                <tr key={id ?? index}>

                                  <td>
                                    <img
                                      src={
                                        food.imageUrl ||
                                        food.image ||
                                        sampleFoods[0].imageUrl
                                      }
                                      alt={food.name}
                                      style={{
                                        width: "55px",
                                        height: "55px",
                                        objectFit: "cover",
                                        borderRadius: "8px"
                                      }}
                                    />
                                  </td>

                                  <td>
                                    {food.name || food.foodName}
                                  </td>

                                  <td>{food.category}</td>

                                  <td>
                                    {money(food.price || food.foodPrice)}
                                  </td>

                                  <td>{food.restaurantId ?? "-"}</td>

                                  <td>
                                    <span
                                      className={`badge ${
                                        food.available === false
                                          ? "bg-secondary"
                                          : "bg-success"
                                      }`}
                                    >
                                      {food.available === false
                                        ? "Unavailable"
                                        : "Available"}
                                    </span>
                                  </td>

                                  <td>
                                    <div className="d-flex gap-2">

                                      <button
                                        className="btn btn-sm btn-outline-primary"
                                        onClick={() => editFood(food)}
                                        title="Edit food"
                                      >
                                        <i className="bi bi-pencil-square" />
                                      </button>

                                      <button
                                        className="btn btn-sm btn-outline-danger"
                                        onClick={() => deleteFood(id)}
                                        title="Delete food"
                                      >
                                        <i className="bi bi-trash" />
                                      </button>

                                    </div>
                                  </td>

                                </tr>
                              );
                            })}

                            {!foods.length && (
                              <tr>
                                <td
                                  colSpan="7"
                                  className="text-center py-4"
                                >
                                  No food items found.
                                </td>
                              </tr>
                            )}

                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </>
              )}

            </div>
          </section>
        )}

        {/* CART PAGE */}
        {page === "cart" && (
          <section className="section-space page-min-height">

            <div className="container">

              <div className="section-heading">

                <div>
                  <span className="eyebrow">Almost there</span>
                  <h2>Your cart</h2>
                </div>

                <button
                  className="text-link"
                  onClick={() => setPage("menu")}
                >
                  Continue shopping
                </button>

              </div>

              {!cart.length ? (
                <div className="empty-state">
                  <i className="bi bi-bag" />
                  <h4>Your cart is empty</h4>
                  <p>Add something delicious to get started.</p>

                  <button
                    className="btn btn-orange rounded-pill px-4"
                    onClick={() => setPage("menu")}
                  >
                    Explore menu
                  </button>
                </div>
              ) : (
                <div className="row g-4">

                  <div className="col-lg-8">

                    <div className="cart-panel">

                      {cart.map((item) => (
                        <div className="cart-item" key={item.id}>

                          <img src={item.image} alt={item.name} />

                          <div className="cart-item-info">
                            <h6>{item.name}</h6>
                            <strong>{money(item.price)}</strong>
                          </div>

                          <div className="quantity-control">

                            <button
                              onClick={() =>
                                changeQuantity(item.id, -1)
                              }
                            >
                              <i className="bi bi-dash" />
                            </button>

                            <span>{item.quantity}</span>

                            <button
                              onClick={() =>
                                changeQuantity(item.id, 1)
                              }
                            >
                              <i className="bi bi-plus" />
                            </button>

                          </div>

                          <strong className="item-total">
                            {money(item.price * item.quantity)}
                          </strong>

                        </div>
                      ))}

                    </div>

                    <div className="checkout-panel mt-4">

                      <h5>Delivery details</h5>

                      <label className="form-label mt-3">
                        Delivery address
                      </label>

                      <textarea
                        className="form-control"
                        rows="3"
                        value={address}
                        onChange={(event) =>
                          setAddress(event.target.value)
                        }
                        placeholder="House number, street, area, city, PIN code"
                      />

                      <label className="form-label mt-3">
                        Payment method
                      </label>

                      <select
                        className="form-select"
                        value={paymentMethod}
                        onChange={(event) =>
                          setPaymentMethod(event.target.value)
                        }
                      >
                        <option value="COD">Cash on delivery</option>
                        <option value="UPI">
                          UPI (requires Payment Service support)
                        </option>
                        <option value="CARD">
                          Card (requires Payment Service support)
                        </option>
                      </select>

                    </div>
                  </div>

                  <div className="col-lg-4">

                    <div className="summary-card">

                      <h5>Order summary</h5>

                      <div>
                        <span>Subtotal</span>
                        <strong>{money(subtotal)}</strong>
                      </div>

                      <div>
                        <span>Delivery fee</span>
                        <strong>{money(deliveryFee)}</strong>
                      </div>

                      <hr />

                      <div className="summary-total">
                        <span>Total</span>
                        <strong>{money(total)}</strong>
                      </div>

                      <button
                        className="btn btn-orange w-100 rounded-pill mt-4 py-3"
                        onClick={placeOrder}
                        disabled={loading}
                      >
                        {loading ? "Placing order..." : "Place order"}
                      </button>

                      <small className="secure-note">
                        <i className="bi bi-shield-check me-1" />
                        Your order details are securely submitted.
                      </small>

                    </div>
                  </div>
                </div>
              )}

            </div>
          </section>
        )}

        {/* ORDERS PAGE */}
        {page === "orders" && (
          <section className="section-space page-min-height">
            <div className="container">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">Your food journey</span>
                  <h2>My Orders</h2>
                </div>
                <button className="text-link" onClick={loadOrders} disabled={loading}>
                  <i className="bi bi-arrow-clockwise me-1" />
                  {loading ? "Refreshing..." : "Refresh"}
                </button>
              </div>

              {!orders.length ? (
                <div className="empty-state">
                  <i className="bi bi-receipt" />
                  <h4>No orders to show</h4>
                  <p>Your placed orders will appear here.</p>
                  <button
                    className="btn btn-orange rounded-pill px-4"
                    onClick={() => setPage("menu")}
                  >
                    Order food
                  </button>
                </div>
              ) : (
                <div className="orders-list">
                  {orders.map((order, index) => {
                    const orderId = order.id ?? order.orderId ?? index + 1;
                    const orderItems = Array.isArray(order.items) ? order.items : [];
                    const orderTotal = order.totalAmount ?? order.amount ?? 0;
                    const orderDate = order.orderDate ?? order.createdAt;

                    return (
                      <article className="card shadow-sm border-0 mb-4" key={orderId}>
                        <div className="card-body p-4">
                          <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
                            <div>
                              <span className="text-muted small">ORDER NUMBER</span>
                              <h5 className="mb-1">Order #{orderId}</h5>
                              <small className="text-muted">
                                {orderDate
                                  ? new Date(orderDate).toLocaleString()
                                  : "Recently placed"}
                              </small>
                            </div>
                            <span className="badge bg-success px-3 py-2">
                              {order.status || "PLACED"}
                            </span>
                          </div>

                          <hr />
                          <h6 className="mb-3">Order items</h6>

                          {orderItems.length ? (
                            <div className="d-flex flex-column gap-3">
                              {orderItems.map((item, itemIndex) => (
                                <div
                                  className="d-flex justify-content-between align-items-center gap-3"
                                  key={item.id ?? itemIndex}
                                >
                                  <div>
                                    <strong>{item.foodName || `Food item ${item.foodId ?? ""}`}</strong>
                                    <div className="small text-muted">
                                      {item.quantity ?? 0} × {money(item.price)}
                                    </div>
                                  </div>
                                  <strong>
                                    {money(Number(item.price || 0) * Number(item.quantity || 0))}
                                  </strong>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-muted mb-0">Item details are not available for this order.</p>
                          )}

                          <hr />
                          <div className="mb-3">
                            <strong>Delivery address</strong>
                            <p className="text-muted mb-0">
                              {order.deliveryAddress || "Address not available"}
                            </p>
                          </div>

                          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                            <strong>Total amount</strong>
                            <h5 className="text-success mb-0">{money(orderTotal)}</h5>
                          </div>
                          {(order.paymentStatus || order.paymentMethod) && (
                            <div className="small text-muted mt-2">
                              Payment: {order.paymentStatus || order.paymentMethod}
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {/* PROFILE PAGE */}
        {page === "profile" && (
          <section className="section-space page-min-height">

            <div className="container narrow-container">

              <span className="eyebrow">Account details</span>
              <h2 className="mb-4">My profile</h2>

              <div className="profile-card">

                <div className="profile-avatar">
                  <i className="bi bi-person-fill" />
                </div>

                <h4>{user?.name || "Foodie customer"}</h4>
                <p>{user?.email}</p>

                <div className="profile-detail">
                  <span>Phone</span>
                  <strong>{user?.phone || "Not provided"}</strong>
                </div>

                <div className="profile-detail">
                  <span>Role</span>
                  <strong>{normalizeRole(user?.role) || "CUSTOMER"}</strong>
                </div>

                <button
                  className="btn btn-outline-danger rounded-pill mt-4"
                  onClick={logout}
                >
                  Logout
                </button>

              </div>
            </div>
          </section>
        )}

      </main>

      {/* FOOTER */}
      <footer className="footer">

        <div className="container">

          <div className="footer-top">

            <div>
              <div className="footer-brand">
                <i className="bi bi-egg-fried me-2" />
                Foodie<span>.</span>
              </div>

              <p>
                Good food, good mood. Delicious meals delivered with care.
              </p>
            </div>

            <div className="footer-links">

              <button onClick={() => setPage("home")}>
                Home
              </button>

              <button onClick={() => setPage("menu")}>
                Menu
              </button>

              <button onClick={loadOrders}>
                My orders
              </button>

              {isAdmin && (
                <button onClick={() => setPage("admin")}>
                  Admin
                </button>
              )}

            </div>
          </div>

          <div className="footer-bottom">

            <span>
              © {new Date().getFullYear()} Foodie. All rights reserved.
            </span>

            <span>
              Made for food lovers
              <i className="bi bi-heart-fill" />
            </span>

          </div>
        </div>
      </footer>

      {/* LOGIN / SIGNUP MODAL */}
      {showAuth && (
        <div
          className="modal-backdrop-custom"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowAuth(false);
            }
          }}
        >

          <div className="auth-modal">

            <button
              className="modal-close"
              onClick={() => setShowAuth(false)}
            >
              <i className="bi bi-x-lg" />
            </button>

            <div className="auth-icon">
              <i className="bi bi-person-heart" />
            </div>

            <h3>
              {authMode === "login"
                ? "Welcome back!"
                : "Create your account"}
            </h3>

            <p className="text-muted">
              {authMode === "login"
                ? "Log in to continue your food journey."
                : "Sign up and discover your next favourite meal."}
            </p>

            <form onSubmit={submitAuth}>

              {authMode === "signup" && (
                <>
                  <label className="form-label">Full name</label>

                  <input
                    className="form-control mb-3"
                    required
                    value={authForm.name}
                    onChange={(event) =>
                      setAuthForm({
                        ...authForm,
                        name: event.target.value
                      })
                    }
                    placeholder="Your name"
                  />

                  <label className="form-label">Phone</label>

                  <input
                    className="form-control mb-3"
                    value={authForm.phone}
                    onChange={(event) =>
                      setAuthForm({
                        ...authForm,
                        phone: event.target.value
                      })
                    }
                    placeholder="Phone number"
                  />
                </>
              )}

              <label className="form-label">Email</label>

              <input
                className="form-control mb-3"
                type="email"
                required
                value={authForm.email}
                onChange={(event) =>
                  setAuthForm({
                    ...authForm,
                    email: event.target.value
                  })
                }
                placeholder="name@example.com"
              />

              <label className="form-label">Password</label>

              <input
                className="form-control mb-3"
                type="password"
                required
                minLength="6"
                value={authForm.password}
                onChange={(event) =>
                  setAuthForm({
                    ...authForm,
                    password: event.target.value
                  })
                }
                placeholder="At least 6 characters"
              />

              <button
                className="btn btn-orange w-100 rounded-pill py-3 mt-2"
                disabled={loading}
              >
                {loading
                  ? "Please wait..."
                  : authMode === "login"
                  ? "Login"
                  : "Create account"}
              </button>

            </form>

            <div className="auth-switch">

              {authMode === "login"
                ? "New to Foodie?"
                : "Already have an account?"}

              <button
                onClick={() =>
                  setAuthMode(
                    authMode === "login" ? "signup" : "login"
                  )
                }
              >
                {authMode === "login"
                  ? "Create account"
                  : "Login"}
              </button>

            </div>
          </div>
        </div>
      )}

      <ChatAssistant />

    </div>
  );
}

// FOOD SECTION
function FoodSection({ foods, addToCart, onExplore }) {
  return (
    <section className="section-space soft-section">

      <div className="container">

        <div className="section-heading">

          <div>
            <span className="eyebrow">Handpicked favourites</span>
            <h2>Popular dishes</h2>
          </div>

          <button className="text-link" onClick={onExplore}>
            View full menu
            <i className="bi bi-arrow-right" />
          </button>

        </div>

        <div className="row g-4">

          {foods.map((food, index) => (
            <div
              className="col-md-6 col-lg-4"
              key={food.id ?? food.foodId ?? index}
            >
              <FoodCard food={food} onAdd={addToCart} />
            </div>
          ))}

        </div>
      </div>
    </section>
  );
}

// FOOD CARD
function FoodCard({ food, onAdd }) {
  const image =
    food.imageUrl ||
    food.image ||
    food.imageurl ||
    sampleFoods[0].imageUrl;

  const name =
    food.name ||
    food.foodName ||
    "Delicious food";

  return (
    <article className="food-card">

      <div className="food-image-wrap">

        <img src={image} alt={name} />

        <span className="food-category">
          {food.category || "Chef's choice"}
        </span>

      </div>

      <div className="food-card-body">

        <div className="d-flex justify-content-between gap-2">

          <h5>{name}</h5>

          <strong className="food-price">
            {money(food.price || food.foodPrice)}
          </strong>

        </div>

        <p>
          {food.description ||
            food.instruction ||
            "Freshly prepared with quality ingredients."}
        </p>

        <div className="food-card-bottom">

          <span>
            <i className="bi bi-star-fill" />
            4.5
            <small> • 20-30 min</small>
          </span>

          <button
            className="add-button"
            onClick={() => onAdd(food)}
            aria-label={`Add ${name} to cart`}
          >
            <i className="bi bi-plus-lg" />
          </button>

        </div>
      </div>
    </article>
  );
}

export default App;
