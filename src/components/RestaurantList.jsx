
import React, { useEffect, useState } from "react";

function RestaurantList() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://localhost:8080/api/restaurants")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch restaurants");
        }
        return response.json();
      })
      .then((data) => {
        setRestaurants(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <h3>Loading restaurants...</h3>;
  if (error) return <p>{error}</p>;

  return (
    <div className="container mt-4">
      <h2>Our Restaurants</h2>

      <div className="row">
        {restaurants.map((restaurant) => (
          <div className="col-md-4 mb-4" key={restaurant.id}>
            <div className="card h-100">
              <img
                src={restaurant.imageUrl}
                className="card-img-top"
                alt={restaurant.name}
                style={{ height: "200px", objectFit: "cover" }}
              />

              <div className="card-body">
                <h5 className="card-title">{restaurant.name}</h5>
                <p>{restaurant.description}</p>
                <p><strong>Cuisine:</strong> {restaurant.cuisine}</p>
                <p><strong>Address:</strong> {restaurant.address}</p>
                <p><strong>Rating:</strong> ⭐ {restaurant.rating}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default RestaurantList;
