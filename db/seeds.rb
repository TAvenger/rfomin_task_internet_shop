# This file should ensure the existence of records required to run the application in every environment (production,
# development, test). The code here should be idempotent so that it can be executed at any point in every environment.
# The data can then be loaded with the bin/rails db:seed command (or created alongside the database with db:setup).
#
# Example:
#
#   ["Action", "Comedy", "Drama", "Horror"].each do |genre_name|
#     MovieGenre.find_or_create_by!(name: genre_name)
#   end


# the safest option in production is to create admin account once manually
# but for testing purposes admin account is created automatically with password in ENV
admin_password = Rails.env.production? ? ENV.fetch("ADMIN_PASSWORD") : "admin123"

User.find_or_create_by!(email: "admin@example.com") do |user|
  user.first_name = "Admin"
  user.last_name = "Admin"
  user.password = admin_password
  user.role = "admin"
end

[
  { name: "Apple", description: "Sweet and crunchy apples from Ukrainian orchards", price: 35.00 },
  { name: "Pear", description: "Juicy ripe pears", price: 48.50 },
  { name: "Plum", description: "Sweet blue plums", price: 55.00 },
  { name: "Cherry", description: "Fresh sweet cherries", price: 95.00 },
  { name: "Apricot", description: "Soft sun-ripened apricots", price: 80.00 },
  { name: "Peach", description: "Fragrant juicy peaches", price: 70.00 },
  { name: "Grapes", description: "Sweet seedless grapes from southern Ukraine", price: 90.00 },
  { name: "Watermelon", description: "Ripe Kherson watermelon", price: 20.00 },
  { name: "Melon", description: "Very sweet with nice flavour", price: 24 },
  { name: "Orange", description: "It is orange! It can improve your mood", price: 34 }
].each do |attrs|
  Item.find_or_create_by!(name: attrs[:name]) do |item|
    item.description = attrs[:description]
    item.price = attrs[:price]
  end
end
