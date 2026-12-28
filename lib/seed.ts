import { transaction } from "./db";
import { plants } from "../app/API_Plantas";

export function seedProducts() {
  return transaction(async client => {
    await client.query("LOCK TABLE products IN SHARE ROW EXCLUSIVE MODE");
    let count = 0;
    for (const plant of plants) {
      const result = await client.query(
        `INSERT INTO products(nombre, precio, categoria, descripcion, stock, popular, imagen, ocasion)
         SELECT $1::varchar,$2::numeric,$3,$4,100,$5,$6,$7
         WHERE NOT EXISTS (SELECT 1 FROM products WHERE nombre=$1)`,
        [plant.nombre, plant.precio, plant.categoria, `Arreglo floral de ${plant.categoria}.`,
          plant.popular || false, plant.imagen, plant.ocasion]);
      count += result.rowCount || 0;
    }
    return { count };
  });
}
