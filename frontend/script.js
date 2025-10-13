    
//Coger token y usuario de localstorage si estan cada vez que cargo la pagina (por si recargo no tener que iniciar sesion de nuevo) 

window.addEventListener('DOMContentLoaded', () => {
  const savedToken = localStorage.getItem('token');
  const savedUser = localStorage.getItem('user');

  if (savedToken && savedUser) {
    token = savedToken;
    user = JSON.parse(savedUser);
    renderPanel(); // Mostrar el panel automáticamente
  }
});
let allCoasters = [];//variable global para guardar la lista de coasters y que la puedan usar otras funciones fuera de la funcion que la ha guardado
let contentAdmin = document.getElementById('contentAdmin');
let contentUser = document.getElementById('contentUser');

//LOGIN

document.getElementById('loginForm').onsubmit = async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

//COMPROBACION FORMATO EMAIL 

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)){
      let errorEmailLogin=document.getElementById('errorEmailLogin');
      errorEmailLogin.textContent="Email no valido";
      errorEmailLogin.classList.remove("d-none");
      return //detiene el envio
    }
    if (password.length <6 ){
      let errorPwdLogin=document.getElementById('errorPwdLogin');
      errorPwdLogin.textContent="La contraseña debe tener minimo 6 caracteres";
      errorPwdLogin.classList.remove("d-none");
        return;
    }

    try{const resp = await fetch ('http://localhost:8000/api/login',{
        method:'POST',
        headers: {'Content-Type' : 'application/json'},
        body: JSON.stringify({email,password})
    });
    const data = await resp.json();
    if (resp.ok){
        token = data.token;
        user=data.user;

        //guardar en localstorage para que al recargar la pagina no se cierre la sesion
        localStorage.setItem('token',token);
        localStorage.setItem('user',JSON.stringify(user));

        renderPanel();
    }else{
        alert(data.message||'Error al autenticar');
    }
    }
    catch(error){
        console.error('error en la solicitud', error);
        alert('error al conectar al servidor');
    }
}

async function renderPanel(){
//sacar formulario de login, y volver a presentar cuando el usuario haya hecho logout
const divLogin = document.getElementById('divLogin');
divLogin.setAttribute('hidden','');

//mostrar boton logout
const divLogout = document.getElementById('contentLogout');
divLogout.className="ms-3 mt-2 fs-6"
divLogout.innerHTML=`<h2>Hola, ${user.name} (${user.is_admin ? 'admin':'usuario'})</h2>
<button class="btn btn-info mt-2" id = "btn-logout">Cerrar Sesion</button>`

const logoutBtn=document.getElementById('btn-logout');
logoutBtn.addEventListener('click', async() =>{
    await fetch('http://localhost:8000/api/logout',{
        method:'POST',
        headers:{Authorization:`Bearer ${token}`}
    });
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    location.reload();
});

user.is_admin? displayAdmin(): displayUsuario();

}


function displayAdmin(){

contentAdmin.removeAttribute('hidden');

//Guardar coaster administrador
let createForm=document.getElementById('createForm');
let crearBtn=document.getElementById('crearBtn');

crearBtn.addEventListener('click',async(e)=>{
  e.preventDefault();

  //recoger datos del formulario
  let formData = new FormData(createForm);
  let data={};
  formData.forEach((value,key)=>{
    data[key]=value;
  });

    // limpiar mensajes de error anteriores
  document.querySelectorAll("small.text-danger").forEach(el => {
      el.classList.add("d-none");
      el.textContent = "";
  });

     // validación de numéricos
    let valid = true;

    if (isNaN(data["intensidad"]) || data["intensidad"] === "") {
        let errorIntensidad = document.getElementById("errorIntensidad");
        errorIntensidad.textContent = "Intensidad debe ser un número.";
        errorIntensidad.classList.remove("d-none");
        valid = false;
    }

    if (isNaN(data["diversion"]) || data["diversion"] === "") {
        let errorDiversion = document.getElementById("errorDiversion");
        errorDiversion.textContent = "Diversión debe ser un número.";
        errorDiversion.classList.remove("d-none");
        valid = false;
    }

    if (isNaN(data["ranking"]) || data["ranking"] === "") {
        let errorRanking = document.getElementById("errorRanking");
        errorRanking.textContent = "Ranking debe ser un número.";
        errorRanking.classList.remove("d-none");
        valid = false;
    }

    // validación de tipoCredit
    let tipo = document.querySelector('input[name="tipoCredit"]:checked');
    if (tipo) {
        data["tipoCredit"] = tipo.value;
    } else {
        alert("Selecciona un tipo."); 
        valid = false;
    }

    if (!valid) return; // si hay errores, no enviamos nada, return para que el usuario los corrija

    //ahora que ya tenemos los datos correctos recogidos, los enviamos 

    try{
      let response = await fetch("http://localhost:8000/api/store",{
        method:"POST",
        headers:{
          "Content-Type":"application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });

      if (response.ok){
        let result = await response.json();
        alert("Cosater creada correctamente");
        createForm.reset();
      }else{
        let error = await response.json();
        alert("Error al crear:"+(error.message));
      }
    }catch(err){
      alert("Error al conectar al servidor");
    }

   let $tipo = data["tipoCredit"];
   fetchCoasters($tipo); //actualizo el array con la coaster que acabo de añadir
});

//Traer atracciones

let btnShowCoasters=document.getElementById('btnShowCoasters');
let btnShowFlats=document.getElementById('btnShowFlats');
let btnShowAquas=document.getElementById('btnShowAquas');
let btnShowFerias=document.getElementById('btnShowFerias');

btnShowCoasters.addEventListener("click",()=> fetchCoasters("coaster"));
btnShowFlats.addEventListener("click",()=> fetchCoasters("flat"));
btnShowAquas.addEventListener("click",()=> fetchCoasters("aqua"));
btnShowFerias.addEventListener("click",()=> fetchCoasters("feria"));

//funcion para crear los filtros, con las coasters que han venido de la api, correspondientes al boton que se pulso para llamar a la api
//asi por muchas veces que renderice las tarjetas, porque estoy aplicando los filtros, los filtros cargaran todos los datos y ya no cambiaran

} //cerramos aqui displayAdmin, porque estas funciones de debajo se llaman desde el html y si estan dentro de una funcion, no son accesibles, tienen que ser globales, asi que hay que dejarlas fuera de otras funciones

async function fetchCoasters(tipo){
  let url = "http://localhost:8000/api/coasters/admin?tipoCredit="+tipo;
  try{
    let response = await fetch(url,{
      headers:{
        "Authorization":`Bearer ${token}`,
        "Accept":"application/json"
      }
    });

    if(!response.ok){
      let error = await response.json();
      alert("Error"+(error.message));
      return;
    }
    let coasters = await response.json();
    coasters.sort((a,b)=>a.ranking - b.ranking);
    allCoasters = coasters; // guardamos globalmente
    renderCoasters(coasters);
    renderFilters(coasters);
  }
  catch(err){
    alert("error en la red");
  }
};

let board = document.getElementById('board');
let filters = document.getElementById('filters');
let dragged = null;

function renderFilters(coasters){

  filters.innerHTML="";

//crear filtros
let filtersContainer=document.createElement('div');
filtersContainer.id="filtersContainer";
filtersContainer.className = "mt-3 mb-3 d-flex gap-2 align-items-center";
filters.appendChild(filtersContainer);

  filtersContainer.innerHTML = `
    <select id="filterParque" class="form-select form-select-sm"><option value="">Todos los parques</option></select>
    <select id="filterPais" class="form-select form-select-sm"><option value="">Todos los paises</option></select>
    <select id="filterFabricante" class="form-select form-select-sm"><option value="">Todos los fabricantes</option></select>
    <select id="filterModelo" class="form-select form-select-sm"><option value="">Todos los modelos</option></select>
  `;

  const filterParque = document.getElementById('filterParque');
  const filterPais = document.getElementById('filterPais');
  const filterFabricante = document.getElementById('filterFabricante');
  const filterModelo = document.getElementById('filterModelo');

  const uniqueValues = (arr, key) => [...new Set(arr.map(c => c[key]))].sort(); //funcion para sacar valores unicos, pasandole como entrada una array (coasters) y una key (el atributo del que sacaremos valores)

  const fillSelect = (filtro, values, defaultText) =>{
    filtro.innerHTML = `<option value="">${defaultText}</option>`;
    values.forEach(v=>filtro.innerHTML += `<option value="${v}">${v}</option>`);
  } //funcion que pasandole el filtro y los values (que los values saldran de unqueValues) carga todos los values en el filtro

  fillSelect(filterParque,uniqueValues(coasters,'parque'),'Parque');
  fillSelect(filterPais,uniqueValues(coasters,'pais'),'Pais');
  fillSelect(filterFabricante,uniqueValues(coasters,'fabricante'),'Fabricante');
  fillSelect(filterModelo,uniqueValues(coasters,'modelo'),'Modelo'); //llamo a la funcion con cada uno de los filtros, metiendole los datos que vienen de coasters, array que hemos cargado con todas las coasters, sacando los valores unicos

  filterParque.addEventListener('change', applyFilters);
  filterPais.addEventListener('change', applyFilters);
  filterFabricante.addEventListener('change', applyFilters);
  filterModelo.addEventListener('change', applyFilters);
}
    //usar los filtros

  function applyFilters(){
    const parque = filterParque.value;
    const pais = filterPais.value;
    const fabricante = filterFabricante.value;
    const modelo = filterModelo.value;

    const filtered = allCoasters.filter(c =>
      (parque === "" || c.parque === parque) &&
      (pais === "" || c.pais === pais) &&
      (fabricante === "" || c.fabricante === fabricante) &&
      (modelo === "" || c.modelo === modelo)
    );

    filtered.sort((a,b)=>a.ranking - b.ranking);

    renderCoasters(filtered);
  }


//Funcion para mostrar atracciones (llamado desde Traer atracciones con la lista correspondiente al boton pulsado), o llamado desde los filtros con la lista correspondiente al filtrado que se haya hecho

function renderCoasters(coasters){
  board.innerHTML="";

  if(coasters.length===0){
    board.innerHTML='<p>No hay datos</p>'
    return
  }

  //crear cabecera
  let numResults=coasters.length
  let titulo=document.createElement("h2")
  titulo.innerHTML=`${coasters[0].tipoCredit} (${numResults})`;
  titulo.className="mt-2 mb-2 col-12"
  board.appendChild(titulo);

 
  //crear contenido
  coasters.forEach((c, index)=>{
    
    let card = document.createElement("div");
    card.className = 'card tarjeta-coaster text-dark bg-info'
    card.setAttribute('draggable', 'true');
    card.dataset.index = index; // guardamos el índice original
    card.dataset.id = c.id;

    let imgSrc = c.imagen.replace(/\\/g, '/');

    card.innerHTML=`
    <img src="${imgSrc}" alt="imagen" class="card-img-top">
    <div class="card-body">
      <h5 class='card-title'>${c.nombre}</h5>
      <p class="card-text"><strong>Intensidad:</strong><span class="intensidad">${c.intensidad}</span> <strong>Diversion:</strong><span class="diversion">${c.diversion}</span> <strong>Total:</strong>${Number(c.intensidad)+Number(c.diversion)}
      <br><strong>Ranking:</strong><span class="ranking-text">${c.ranking}</span></p>
      <small>${c.parque}-${c.pais}</small><br>
      <small>${c.fabricante}-${c.modelo}</small>
      <div class="d-flex gap-2 mt-2">
      <button onclick="modificarDatos(${c.id})" class="btn btn-warning flex-fill btnModificar">Modificar</button>
      <button onclick="enviarDatos(${c.id})" class="btn btn-success flex-fill d-none">Enviar</button>
      <button onclick="eliminarDatos(${c.id})" class="btn btn-danger flex-fill">Eliminar</button>
      </div>
    </div>
    `;

      card.addEventListener('dragstart', ()=>{
      dragged = card;
      card.classList.add('dragging');
    });

    card.addEventListener('dragend', ()=>{
      dragged = null;
      card.classList.remove('dragging');
      updateRankings(); // actualizar ranking después de soltar
    });

    card.addEventListener('dragover', (e)=>{
      e.preventDefault();
      const bounding = card.getBoundingClientRect();
      const offset = e.clientY - bounding.top - bounding.height/2;
      if(offset < 0){
        board.insertBefore(dragged, card);
      } else {
        board.insertBefore(dragged, card.nextSibling);
      }
    });

  board.appendChild(card);
  });
}

function updateRankings() {
  document.querySelectorAll(".ranking-text").forEach((el, index) => {
    el.textContent = index + 1; // renumera en el orden actual
  });

  actualizarRankinsBbdd();

}

//funcion para actualizar los rankings

  async function actualizarRankinsBbdd () {
  const cards = document.querySelectorAll(".tarjeta-coaster");
  let arrayIdRanking=[];

  cards.forEach((card,index)=>{
    arrayIdRanking.push({
      id: card.dataset.id,
      ranking: index + 1
    });
  });

  try {
    let resp = await fetch ("http://localhost:8000/api/updateRankings",{
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify ({rankings: arrayIdRanking})
    });
    if (resp.ok){
      alert("Rankings actualizados correctamente");
    }else{
      let error = await resp.json();
      alert("Error al actualizar:" + (error.message));
    }
  }catch(err){
    console.error(err);
    alert("Error al conectar al servidor");
  }

  //actualizo el array de datos, con el tipo de cosaster que estoy trabajando, con los rankings actualizados
let titulo = document.querySelector("#board h2");
if (titulo) {
  // sacamos la palabra antes del primer espacio o paréntesis
  let tipoActual = titulo.textContent.split(" ")[0].trim().toLowerCase();
  fetchCoasters(tipoActual);
}
};

//funcion hacer los campos de la tarjeta editables

function modificarDatos(id){
  const card = document.querySelector(`.tarjeta-coaster[data-id="${id}"]`);
  if(!card) return;

  const intensidad = card.querySelector(".intensidad");
  const diversion = card.querySelector(".diversion");

  const intensidadValue = intensidad.textContent.trim();
  const diversionValue = diversion.textContent.trim();

  intensidad.innerHTML = `<input type="number" class="form-control form-control-sm input-intensidad" value="${intensidadValue}">`;
  diversion.innerHTML = `<input type="number" class="form-control form-control-sm input-diversion" value="${diversionValue}">`;

  const intensidadInput = card.querySelector(".input-intensidad");
  intensidadInput.focus();
  intensidadInput.select(); //para que automaticamente salga seleccionado el valor del 1º campo y no haya que dar doble click

  const enviarBtn = card.querySelector(".btn-success");
  enviarBtn.classList.remove("d-none");
  
  const modificarBtn = card.querySelector(".btnModificar");
  modificarBtn.classList.add("d-none");
}

async function enviarDatos(id){
  const card = document.querySelector(`.tarjeta-coaster[data-id="${id}"]`);
  if(!card) return;

  const intensidadInput = card.querySelector(".input-intensidad").value;
  const diversionInput = card.querySelector(".input-diversion").value;

  //const intensidadNum = Number(intensidadInput);
  //const diversionNum = Number(diversionInput);

  if (intensidadInput === "" || isNaN(intensidadInput)){
    alert("la intensidad debe ser un numero valido");
    return;    //validamos estos datos por si nos han puesto algo raro
}

if (diversionInput === "" || isNaN(diversionInput)){
  alert("la diversion debe de ser un numero valido");
  return;
}

try{
  let resp = await fetch (`http://localhost:8000/api/update/${id}`,{
    method: "POST",
    headers: {
      "Content-Type":"application/json",
      "Authorization":`Bearer ${token}`
      },
    body: JSON.stringify({
      intensidad:Number(intensidadInput),
      diversion:Number(diversionInput)
    })
  });
if (resp.ok){
  card.querySelector(".intensidad").textContent = intensidadInput;
  card.querySelector(".diversion").textContent = diversionInput;

  //valores actualizados en la bbdd, pero lo actualizamos tambien en la variable global que contiene los datos de las coasters
  const coaster=allCoasters.find(c=>c.id===Number(id));
  if(coaster){
    coaster.intensidad=Number(intensidadInput);
    coaster.diversion=Number(diversionInput);
  }

  alert("datos actualizados correctamente");
  applyFilters(); // recargar las tarjetas porque sino la suma queda el valor antiguo (llamo a filters porque si llamo a rendercoasters se van los filtros que estaban)

}else{
  let error = await resp.json();
  alert("error al actualizar:" + (error.message || "Desconocido"));
}
}catch (err){
  console.error(err);
  alert("error al conectar al servidor");
}
}

//funcion para eliminar

async function eliminarDatos(id){
  if(!confirm("Seguro que quieres eliminar esta coaster")) return;

  try{
    let resp = await fetch (`http://localhost:8000/api/delete/${id}`,{
      method: "DELETE",
      headers:{"Content-Type":"application/json",
        "Authorization":`Bearer ${token}`
      }
  })
  if (resp.ok){
    //Eliminar del frontend
    const card = document.querySelector(`.tarjeta-coaster[data-id="${id}"]`);
    if (card) card.remove();

    //Eliminar de array global por si aplico filtros que no salga
    allCoasters=allCoasters.filter(c => c.id !==id);

    alert("Coaster eliminada correctamente");
  }else{
    const error = await resp.json();
    alert("error al eliminar:" + (error.message || "Desconocido"));
  }

}catch{(err);
  console.error(err);
  alert("Error al conectar al servidor");
}

renderFilters(allCoasters);
applyFilters();

}