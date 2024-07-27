document.addEventListener("DOMContentLoaded", () => {
  const closeButton = document.getElementById("close-button");
  closeButton.addEventListener("click", () => {
    console.log("Close button clicked");
    window.close();
  });

  const notificationIcon = document.getElementById("notification-icon");
  notificationIcon.addEventListener("click", () => {
    console.log("Notification icon clicked");
    alert("No new notifications");
  });

  const tabs = document.querySelectorAll(".tab");
  const tabContents = document.querySelectorAll(".tab-content");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      console.log(`Tab clicked: ${tab.id}`);
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");

      tabContents.forEach((content) => content.classList.remove("active"));
      document
        .getElementById(tab.id.replace("-tab", ""))
        .classList.add("active");
    });
  });

  populateData("orders", "orders-data");
  populateData("wishlists", "wishlist-data");
  populateData("carts", "cart-data");

  setTimeout(analyzeInterests, 1000); // delay to ensure data is populated

  // Add event listener for closing the share popup
  document.getElementById("close-popup").addEventListener("click", () => {
    document.getElementById("share-popup").classList.add("hidden");
  });
});

function populateData(type, elementId) {
  console.log(`Populating data for ${type}`);
  chrome.storage.local.get({ [type]: [] }, (result) => {
    const data = result[type];
    console.log(data); // Log data to check its contents
    const container = document.getElementById(elementId);
    container.innerHTML = ""; // Clear any existing data

    data.forEach((item, index) => {
      console.log(`Processing item: ${index}`); // Debugging statement

      const li = document.createElement("li");
      li.classList.add("product-item");
      li.id = `product-${type}-${index}`; // Use type and index as unique identifier

      const img = document.createElement("img");
      img.src = item.image || "placeholder.png"; // Fallback image
      img.classList.add("product-image");

      const infoDiv = document.createElement("div");
      infoDiv.classList.add("product-info");

      const nameDiv = document.createElement("div");
      nameDiv.classList.add("product-name");
      nameDiv.textContent = item.name;

      const buttonContainer = document.createElement("div");
      buttonContainer.classList.add("button-container");

      // Create Visit button
      const visitButton = document.createElement("button");
      visitButton.textContent = "Visit";
      visitButton.classList.add("visit-button");
      visitButton.onclick = () => {
        console.log(`Visit button clicked for item index: ${index}`); // Debugging statement
        window.open(item.url, "_blank"); // Open product URL in a new tab
      };

      // Create Remove button
      const removeButton = document.createElement("button");
      removeButton.textContent = "Remove";
      removeButton.classList.add("remove-button");
      removeButton.onclick = () => {
        console.log(`Remove button clicked for item index: ${index}`); // Debugging statement
        removeItem(type, index); // Use type and index for removal
      };

      // Create Share button
      const shareButton = document.createElement("button");
      shareButton.textContent = "Share";
      shareButton.classList.add("share-button");
      shareButton.onclick = () => {
        console.log(`Share button clicked for item index: ${index}`); // Debugging statement
        showSharePopup(item.url); // Call function to handle sharing
      };

      // Add buttons to container
      buttonContainer.appendChild(visitButton);
      buttonContainer.appendChild(removeButton);
      buttonContainer.appendChild(shareButton);

      infoDiv.appendChild(nameDiv);
      infoDiv.appendChild(buttonContainer);

      li.appendChild(img);
      li.appendChild(infoDiv);
      container.appendChild(li);
    });
  });
}

function analyzeInterests() {
  console.log("Analyzing user interests");
  const interests = new Set();
  const keywords = {
    TIGHTS: ["tights", "leggings"],
    SWIMWEAR: ["swimwear", "bikini", "swimsuit"],
    SWEATSHIRTS: ["sweatshirt", "hoodie"],
    OTHERS: ["toy", "pen", "gadget"],
  };

  ["orders", "wishlists", "carts"].forEach((type) => {
    chrome.storage.local.get({ [type]: [] }, (result) => {
      const data = result[type];
      data.forEach((item) => {
        const name = item.name.toLowerCase();
        for (const category in keywords) {
          if (keywords[category].some((keyword) => name.includes(keyword))) {
            interests.add(category);
          }
        }
      });

      if (type === "carts") {
        updateInterestsUI(interests);
      }
    });
  });
}

function updateInterestsUI(interests) {
  console.log("Updating interests UI");
  const interestsContainer = document.querySelector(".interests");
  interestsContainer.innerHTML = "";
  if (interests.size > 0) {
    interests.forEach((interest) => {
      const interestElement = document.createElement("span");
      interestElement.textContent = interest;
      interestsContainer.appendChild(interestElement);
    });
  } else {
    const noInterestsElement = document.createElement("span");
    noInterestsElement.textContent = "No interests found";
    interestsContainer.appendChild(noInterestsElement);
  }
}

function removeItem(type, index) {
  console.log(`Removing item from ${type} with index: ${index}`); // Debugging statement
  const productElement = document.getElementById(`product-${type}-${index}`);
  if (productElement) {
    productElement.remove();

    chrome.storage.local.get({ [type]: [] }, (result) => {
      let items = result[type];
      items = items.filter((_, i) => i !== index);
      chrome.storage.local.set({ [type]: items });
    });
  } else {
    console.error(`Product element with index ${index} not found`);
  }
}

function showSharePopup(url) {
  const encodedUrl = encodeURIComponent(url);

  document
    .getElementById("whatsapp-share")
    .setAttribute("href", `https://api.whatsapp.com/send?text=${encodedUrl}`);
  document
    .getElementById("twitter-share")
    .setAttribute("href", `https://twitter.com/intent/tweet?url=${encodedUrl}`);
  document
    .getElementById("facebook-share")
    .setAttribute(
      "href",
      `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`
    );
  document
    .getElementById("instagram-share")
    .setAttribute("href", `https://www.instagram.com/`);
  document
    .getElementById("snapchat-share")
    .setAttribute(
      "href",
      `https://www.snapchat.com/scan?attachmentUrl=${encodedUrl}`
    );

  document.getElementById("share-popup").classList.remove("hidden");
}
