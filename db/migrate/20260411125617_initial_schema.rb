# 空迁移：用于生成并提交 db/schema.rb，满足 CI（db:test:prepare）与团队协作。
class InitialSchema < ActiveRecord::Migration[8.1]
  def change
  end
end
