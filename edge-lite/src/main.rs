use glossa_edge_api::check;
fn main(){
 let a:Vec<String>=std::env::args().collect();
 if a.len()!=3{std::process::exit(2)}
 println!("{}",check(&a[1],&a[2]) as u32);
}
