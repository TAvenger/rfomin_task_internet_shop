class CreateOrders < ActiveRecord::Migration[8.1]
  def change
    create_table :orders do |t|
      t.references :user, null: false, foreign_key: { on_delete: :restrict }
      t.decimal :amount, precision: 12, scale: 2, null: false

      t.timestamps
    end

    add_check_constraint :orders, "amount >= 0", name: "orders_amount_check"
  end
end
