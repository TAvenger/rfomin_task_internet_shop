class OrdersController < ApplicationController
  MAX_QUANTITY = 99

  def index
    respond_to do |format|
      format.html
      format.json do
        orders = current_user.orders.includes(orders_descriptions: :item).order(id: :desc)
        render json: orders.map { |order|
          {
            id: order.id,
            amount: order.amount,
            created_at: order.created_at,
            items: order.orders_descriptions.map { |line|
              {
                item_id: line.item_id,
                name: line.item.name,
                price: line.item.price,
                quantity: line.quantity
              }
            }
          }
        }
      end
    end
  end

  def create
    lines = params.require(:items)
    ids = lines.map { |l|
      l[:item_id].to_i
    }
    items_by_id = Item.visible.where(id: ids).index_by(&:id)

    amount = 0
    rows = lines.map do |line|
      item = items_by_id[line[:item_id].to_i]
      raise ArgumentError, "Invalid item" if item.nil?
      quantity = Integer(line[:quantity], exception: false)
      raise ArgumentError, "Invalid quantity" if quantity.nil? || quantity < 1 || quantity > MAX_QUANTITY
      amount = amount + item.price * quantity
      { item: item, quantity: quantity }
    end

    user_id = current_user.id
    order = nil
    ActiveRecord::Base.transaction do
      order = Order.create!(
        user_id: user_id,
        amount: amount
      )
      rows.each do |row|
        OrdersDescription.create!(
          order_id: order.id,
          item_id: row[:item].id,
          quantity: row[:quantity]
        )
      end
    end

    render json: { id: order.id }, status: :created
  rescue KeyError, ArgumentError => e
    render json: { error: e.message }, status: :unprocessable_content
  rescue ActiveRecord::RecordInvalid => e
    render json: { error: e.message }, status: :unprocessable_content
  end
end
