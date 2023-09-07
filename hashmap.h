#include "array.h"
#include <stdbool.h>

#define HASH_MAP_SIZE 10007 // Prime number

typedef struct {
  char *key;
  void *value;
} pair;

typedef struct {
  pair buckets[HASH_MAP_SIZE];
  array *indexes;
  array *collisions;
} hashmap;

void hashmap_init(hashmap *map);

void hashmap_clear(hashmap *map);

bool hashmap_has(hashmap *map, char *key);

void hashmap_set(hashmap *map, char *key, void *value);

void *hashmap_get(hashmap *map, char *key);
