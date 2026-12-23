class Item < ApplicationRecord
  has_many :orders_descriptions, dependent: :restrict_with_error

  validates :name, presence: true, uniqueness: { case_sensitive: false }
  validates :price, presence: true, numericality: { greater_than_or_equal_to: 0, less_than: 100_000_000 }

  scope :visible, -> { where(deleted: false) }
  scope :search, ->(query) {
    query.present? ? where("name ILIKE :q OR description ILIKE :q", q: "%#{sanitize_sql_like(query)}%") : all
  }
end
