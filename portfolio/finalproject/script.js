function addToCart(book){

let cart=document.getElementById("cart")

let li=document.createElement("li")

li.textContent=book + " added to cart"

cart.appendChild(li)

}