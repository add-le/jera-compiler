#include "hashmap.h"
#include "array.h"
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

unsigned int _hashmap_hash(char *key) {
  // Hash
  unsigned int h = 0;
  unsigned int len = strlen(key);
  for (int i = 0; i < len; i++) {
    unsigned int high_part = h & 0xf8000000;
    h = h << 5;
    h = h ^ (high_part >> 27);
    h = h ^ key[i];
  }

  return h % HASH_MAP_SIZE;
}

void hashmap_init(hashmap *map) {
  array *indexes = (array *)malloc(sizeof(array));
  array *collisions = (array *)malloc(sizeof(array));
  if (indexes != NULL && collisions != NULL) {
    array_init(indexes);
    array_init(collisions);
    map->indexes = indexes;
    map->collisions = collisions;
  } else {
    fprintf(stderr, "Failed hashmap init");
    exit(EXIT_FAILURE);
  }
}

void hashmap_clear(hashmap *map) {
  array_clear(map->indexes);
  array_clear(map->collisions);
}

bool hashmap_has(hashmap *map, char *key) {
  int len = array_length(map->indexes);

  if (len == 0) {
    return false;
  }

  unsigned int hash = _hashmap_hash(key);
  for (int i = 0; i < len; i++) {
    unsigned int current_hash = (unsigned long)array_at(map->indexes, i);
    if (current_hash == hash) {
      return true;
    }
  }

  return false;
}

void hashmap_set(hashmap *map, char *key, void *value) {
  unsigned int hash = _hashmap_hash(key);
  if (hashmap_has(map, key)) {
    if (strcmp(map->buckets[hash].key, key) == 0) {
      map->buckets[hash].value = value;
    } else {
      // Collisions
      pair *pair_ptr = (pair *)malloc(sizeof(pair));
      pair_ptr->key = key;
      pair_ptr->value = value;
      array_push(map->collisions, pair_ptr);
    }
  } else {
    array_push(map->indexes, (void *)(long)hash);
    pair p = {.key = key, .value = value};
    map->buckets[hash] = p;
  }
};

void *hashmap_get(hashmap *map, char *key) {
  if (!hashmap_has(map, key)) {
    return NULL;
  }

  unsigned int hash = _hashmap_hash(key);
  pair current_pair = map->buckets[hash];

  if (strcmp(current_pair.key, key) == 0) {
    return current_pair.value;
  } else {
    int len = array_length(map->collisions);
    for (int i = 0; i < len; i++) {
      pair *p = array_at(map->collisions, i);
      if (strcmp(key, p->key) == 0) {
        return p->value;
      }
    }
  }

  return NULL;
}