require "test_helper"

class ShopFlowsTest < ActionDispatch::IntegrationTest
  include Devise::Test::IntegrationHelpers

  setup do
    @admin = User.create!(first_name: "A", last_name: "Admin", email: "admin@test.com",
                          password: "password123", role: "admin")
    @user = User.create!(first_name: "U", last_name: "User", email: "user@test.com",
                         password: "password123", role: "user")
    @apple = Item.create!(name: "Apple", price: 10.50)
    @pear = Item.create!(name: "Pear", price: 4)
    @hidden = Item.create!(name: "Hidden", price: 1, deleted: true)
  end

  test "checkout creates an order with correct amount and lines" do
    sign_in @user

    assert_difference [ "Order.count" ], 1 do
      assert_difference "OrdersDescription.count", 2 do
        post "/orders", params: { items: [
          { item_id: @apple.id, quantity: 2 },
          { item_id: @pear.id, quantity: 3 }
        ] }, as: :json
      end
    end

    assert_response :created
    assert_equal 33.0, Order.last.amount.to_f
    assert_equal @user.id, Order.last.user_id
  end

  test "checkout rejects deleted items and invalid quantities without creating an order" do
    sign_in @user

    assert_no_difference [ "Order.count", "OrdersDescription.count" ] do
      post "/orders", params: { items: [ { item_id: @hidden.id, quantity: 1 } ] }, as: :json
      assert_response :unprocessable_content

      post "/orders", params: { items: [ { item_id: @apple.id, quantity: 100 } ] }, as: :json
      assert_response :unprocessable_content
    end
  end

  test "deleted items are visible only to admins and item editing is admin-only" do
    sign_in @user
    get "/items.json"
    assert_equal %w[Apple Pear], response.parsed_body.map { |i| i["name"] }

    patch "/items/#{@apple.id}", params: { item: { price: 1 } }, as: :json
    assert_response :forbidden

    sign_out @user
    sign_in @admin
    get "/items.json"
    assert_equal 3, response.parsed_body.size
  end
end
