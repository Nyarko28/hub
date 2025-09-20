exports.up = function(knex) {
  return knex.schema.table('users', function(table) {
    table.string('social_id').nullable();
    table.string('social_provider').nullable();
  });
};

exports.down = function(knex) {
  return knex.schema.table('users', function(table) {
    table.dropColumn('social_id');
    table.dropColumn('social_provider');
  });
};
