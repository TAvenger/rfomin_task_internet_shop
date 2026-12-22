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
