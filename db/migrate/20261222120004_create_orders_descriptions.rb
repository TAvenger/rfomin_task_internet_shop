class CreateOrdersDescriptions < ActiveRecord::Migration[8.1]
  def change
    create_table :orders_descriptions do |t|
      t.references :order, null: false, foreign_key: { on_delete: :cascade }
      t.references :item, null: false, foreign_key: { on_delete: :restrict }
      t.integer :quantity, null: false

      t.timestamps
    end

    add_check_constraint :orders_descriptions, "quantity > 0", name: "orders_descriptions_quantity_check"
  end
end
