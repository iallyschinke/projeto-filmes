import tabelafilmes from "./tabela.js";
import express from "express";

// Criamos nossa aplicação usando o Express.
// O "app" será usado para criar as rotas da API.
const app = express();

// ======================================================
// MIDDLEWARE
// ======================================================

// Permite que o Express entenda JSON enviado pelo usuário.
//
// Exemplo de JSON recebido:
//
// {
//   "nome": "Blade Runner",
//   "sigla": "BR"
// }
//
// Sem express.json(), req.body poderia vir vazio.
app.use(express.json());

// ======================================================
// ADICIONAR ID AOS FILMES
// ======================================================

// O forEach percorre todos os filmes do array.
//
// "filme" = filme atual.
// "indice" = posição atual no array.
//
// Exemplo:
//
// índice 0 -> id 1
// índice 1 -> id 2
// índice 2 -> id 3
tabelafilmes.forEach((filme, indice) => {
  // Se o filme ainda NÃO possui ID...
  if (!filme.id) {
    // ...criamos um ID usando a posição dele no array + 1.
    filme.id = indice + 1;
  }
});

// ======================================================
// GET /filmes
// LISTAR TODOS OU FILTRAR
// ======================================================

// GET significa que estamos CONSULTANDO informações.
//
// Exemplos:
//
// GET /filmes
// -> mostra todos.
//
// GET /filmes?genero=Drama
// -> mostra apenas Drama.
//
// GET /filmes?ano=1994
// -> mostra apenas filmes de 1994.
app.get("/filmes", (req, res) => {
  // req.query pega os parâmetros depois do ? da URL.
  //
  // Exemplo:
  //
  // /filmes?genero=Drama&ano=1994
  //
  // genero = "Drama"
  // ano = "1994"
  const { genero, diretor, ano } = req.query;

  // Começamos com TODOS os filmes.
  //
  // Conforme os filtros existirem,
  // vamos diminuindo essa lista.
  let resultado = tabelafilmes;

  // ------------------------------------------------------
  // FILTRO POR GÊNERO
  // ------------------------------------------------------

  if (genero) {
    // filter() percorre o array e cria outro array
    // somente com os filmes que passaram na condição.
    resultado = resultado.filter(
      (filme) =>
        filme.genero &&
        // toLowerCase() evita problema com maiúsculas/minúsculas.
        //
        // "Drama"
        // "drama"
        // "DRAMA"
        //
        // serão tratados como iguais.
        filme.genero.toLowerCase() === genero.toLowerCase(),
    );
  }

  // ------------------------------------------------------
  // FILTRO POR DIRETOR
  // ------------------------------------------------------

  if (diretor) {
    resultado = resultado.filter(
      (filme) =>
        filme.diretor && filme.diretor.toLowerCase() === diretor.toLowerCase(),
    );
  }

  // ------------------------------------------------------
  // FILTRO POR ANO
  // ------------------------------------------------------

  if (ano) {
    resultado = resultado.filter(
      (filme) =>
        // Primeiro verificamos se o filme possui ano.
        filme.ano &&
        // Transformamos os dois lados em texto para comparar.
        filme.ano.toString() === ano.toString(),
    );
  }

  // Envia o resultado final em JSON.
  res.json(resultado);
});

// ======================================================
// GET /filmes/estatisticas
// RESUMO GERAL
// ======================================================

app.get("/filmes/estatisticas", (req, res) => {
  // .length informa quantos elementos existem no array.
  const totalFilmes = tabelafilmes.length;

  // reduce() percorre todos os filmes e vai acumulando valores.
  //
  // Exemplo Oscars:
  //
  // 3 + 2 + 0 + 5...
  const totalOscars = tabelafilmes.reduce((total, filme) => {
    // Number() transforma em número.
    //
    // "3" -> 3
    //
    // filme.oscars || 0 significa:
    //
    // se possui Oscars -> utiliza o valor.
    // se não possui -> utiliza 0.
    return total + Number(filme.oscars || 0);
  }, 0);

  // Mesma ideia, mas somando bilheterias.
  const bilheteriaTotal = tabelafilmes.reduce((total, filme) => {
    return total + Number(filme.bilheteria || 0);
  }, 0);

  // Soma todas as avaliações.
  const somaAvaliacoes = tabelafilmes.reduce((total, filme) => {
    return total + Number(filme.avaliacao || 0);
  }, 0);

  // Calcula a média.
  //
  // soma das notas / quantidade de filmes.
  //
  // A condição totalFilmes > 0 evita divisão por zero.
  const mediaAvaliacoes = totalFilmes > 0 ? somaAvaliacoes / totalFilmes : 0;

  // Retorna somente um resumo das estatísticas.
  res.json({
    totalFilmes,
    totalOscars,
    bilheteriaTotal,

    // toFixed(2) limita para duas casas decimais.
    mediaAvaliacoes: Number(mediaAvaliacoes.toFixed(2)),
  });
});

// ======================================================
// GET /filmes/estatisticas/oscars
// ESTATÍSTICAS SOMENTE SOBRE OSCARS
// ======================================================

app.get("/filmes/estatisticas/oscars", (req, res) => {
  // filter() pega somente filmes com mais de 0 Oscars.
  const filmesComOscar = tabelafilmes.filter(
    (filme) => Number(filme.oscars || 0) > 0,
  );

  // Soma os Oscars somente desses filmes.
  const totalOscars = filmesComOscar.reduce((total, filme) => {
    return total + Number(filme.oscars);
  }, 0);

  // Média =
  //
  // total de Oscars
  // ----------------
  // quantidade de filmes premiados
  const mediaOscars =
    filmesComOscar.length > 0 ? totalOscars / filmesComOscar.length : 0;

  // Criamos uma CÓPIA do array usando [...]
  //
  // Isso é importante porque sort() altera o array original.
  const ranking = [...filmesComOscar].sort(
    // b - a ordena do MAIOR para o MENOR.
    (a, b) => Number(b.oscars) - Number(a.oscars),
  );

  res.json({
    // Quantos filmes ganharam pelo menos 1 Oscar.
    quantidadeFilmesComOscar: filmesComOscar.length,

    // Quantidade total de Oscars.
    totalOscars,

    // Média de Oscars.
    mediaOscars: Number(mediaOscars.toFixed(2)),

    // ranking[0] é o primeiro colocado.
    filmeComMaisOscars:
      ranking.length > 0
        ? {
            nome: ranking[0].nome,
            oscars: ranking[0].oscars,
          }
        : null,

    // map() cria uma nova lista.
    //
    // Aqui não queremos devolver o objeto inteiro.
    // Só queremos ID, nome e Oscars.
    filmes: ranking.map((filme) => ({
      id: filme.id,
      nome: filme.nome,
      oscars: filme.oscars,
    })),
  });
});

// ======================================================
// GET /filmes/estatisticas/avaliacoes
// ======================================================

app.get("/filmes/estatisticas/avaliacoes", (req, res) => {
  // Selecionamos somente filmes que possuem avaliação.
  const filmesComAvaliacao = tabelafilmes.filter(
    (filme) => filme.avaliacao !== undefined,
  );

  // Se ninguém possuir avaliação, encerramos a função aqui.
  if (filmesComAvaliacao.length === 0) {
    return res.json({
      mensagem: "Nenhum filme possui avaliação",
    });
  }

  // Ordena da maior avaliação para a menor.
  const ranking = [...filmesComAvaliacao].sort(
    (a, b) => Number(b.avaliacao) - Number(a.avaliacao),
  );

  // Soma todas as avaliações.
  const soma = filmesComAvaliacao.reduce((total, filme) => {
    return total + Number(filme.avaliacao);
  }, 0);

  // Média das avaliações.
  const media = soma / filmesComAvaliacao.length;

  res.json({
    mediaAvaliacoes: Number(media.toFixed(2)),

    // Primeiro elemento do ranking.
    melhorAvaliado: {
      nome: ranking[0].nome,
      avaliacao: ranking[0].avaliacao,
    },

    // Último elemento do ranking.
    piorAvaliado: {
      nome: ranking[ranking.length - 1].nome,
      avaliacao: ranking[ranking.length - 1].avaliacao,
    },

    // Retorna todos em ordem.
    ranking: ranking.map((filme) => ({
      id: filme.id,
      nome: filme.nome,
      avaliacao: filme.avaliacao,
    })),
  });
});

// ======================================================
// GET /filmes/estatisticas/bilheteria
// ======================================================

app.get("/filmes/estatisticas/bilheteria", (req, res) => {
  // Apenas filmes cuja bilheteria é maior que zero.
  const filmesComBilheteria = tabelafilmes.filter(
    (filme) => Number(filme.bilheteria || 0) > 0,
  );

  // Soma toda a bilheteria.
  const bilheteriaTotal = filmesComBilheteria.reduce((total, filme) => {
    return total + Number(filme.bilheteria);
  }, 0);

  // Ordena do maior faturamento para o menor.
  const ranking = [...filmesComBilheteria].sort(
    (a, b) => Number(b.bilheteria) - Number(a.bilheteria),
  );

  res.json({
    bilheteriaTotal,

    // Se ranking tiver algum filme,
    // mostramos o primeiro.
    //
    // Caso contrário retornamos null.
    maiorBilheteria:
      ranking.length > 0
        ? {
            nome: ranking[0].nome,
            bilheteria: ranking[0].bilheteria,
          }
        : null,

    ranking: ranking.map((filme) => ({
      id: filme.id,
      nome: filme.nome,
      bilheteria: filme.bilheteria,
    })),
  });
});

// ======================================================
// GET /filmes/estatisticas/duracao
// ======================================================

app.get("/filmes/estatisticas/duracao", (req, res) => {
  // Seleciona somente filmes cuja duração é maior que zero.
  const filmesComDuracao = tabelafilmes.filter(
    (filme) => Number(filme.duracao || 0) > 0,
  );

  if (filmesComDuracao.length === 0) {
    return res.json({
      mensagem: "Nenhum filme possui duração cadastrada",
    });
  }

  // Maior duração primeiro.
  const ranking = [...filmesComDuracao].sort(
    (a, b) => Number(b.duracao) - Number(a.duracao),
  );

  // Soma todas as durações.
  const somaDuracao = filmesComDuracao.reduce((total, filme) => {
    return total + Number(filme.duracao);
  }, 0);

  // Calcula média.
  const mediaDuracao = somaDuracao / filmesComDuracao.length;

  res.json({
    mediaDuracao: Number(mediaDuracao.toFixed(2)),

    // Primeiro = maior.
    filmeMaisLongo: {
      nome: ranking[0].nome,
      duracao: ranking[0].duracao,
    },

    // Último = menor.
    filmeMaisCurto: {
      nome: ranking[ranking.length - 1].nome,
      duracao: ranking[ranking.length - 1].duracao,
    },

    filmes: ranking.map((filme) => ({
      id: filme.id,
      nome: filme.nome,
      duracao: filme.duracao,
    })),
  });
});

// ======================================================
// GET /filmes/estatisticas/generos
// ======================================================

app.get("/filmes/estatisticas/generos", (req, res) => {
  // Criamos um objeto vazio.
  //
  // Ele ficará assim:
  //
  // {
  //   Drama: 4,
  //   Ação: 2,
  //   Terror: 3
  // }
  const filmesPorGenero = {};

  tabelafilmes.forEach((filme) => {
    if (filme.genero) {
      // Se o gênero já existe...
      if (filmesPorGenero[filme.genero]) {
        // ...somamos 1.
        filmesPorGenero[filme.genero]++;
      } else {
        // Se ainda não existe,
        // criamos começando em 1.
        filmesPorGenero[filme.genero] = 1;
      }
    }
  });

  // Agora criaremos os percentuais.
  const percentualPorGenero = {};

  // Percorre todas as propriedades do objeto.
  for (const genero in filmesPorGenero) {
    // Fórmula:
    //
    // quantidade do gênero
    // --------------------- × 100
    // total de filmes
    percentualPorGenero[genero] = Number(
      ((filmesPorGenero[genero] / tabelafilmes.length) * 100).toFixed(2),
    );
  }

  res.json({
    quantidadePorGenero: filmesPorGenero,
    percentualPorGenero,
  });
});

// ======================================================
// GET /filmes/estatisticas/diretores
// ======================================================

app.get("/filmes/estatisticas/diretores", (req, res) => {
  const filmesPorDiretor = {};

  tabelafilmes.forEach((filme) => {
    if (filme.diretor) {
      if (filmesPorDiretor[filme.diretor]) {
        filmesPorDiretor[filme.diretor]++;
      } else {
        filmesPorDiretor[filme.diretor] = 1;
      }
    }
  });

  res.json({
    quantidadePorDiretor: filmesPorDiretor,
  });
});

// ======================================================
// GET /filmes/estatisticas/anos
// ======================================================

app.get("/filmes/estatisticas/anos", (req, res) => {
  const filmesPorAno = {};

  tabelafilmes.forEach((filme) => {
    if (filme.ano) {
      // Transformamos o ano em texto para usar como chave.
      const ano = filme.ano.toString();

      if (filmesPorAno[ano]) {
        filmesPorAno[ano]++;
      } else {
        filmesPorAno[ano] = 1;
      }
    }
  });

  // Pegamos somente filmes que possuem ano.
  const filmesComAno = tabelafilmes.filter((filme) => filme.ano);

  // Ordenamos do ano menor para o maior.
  const ordenados = [...filmesComAno].sort(
    (a, b) => Number(a.ano) - Number(b.ano),
  );

  res.json({
    quantidadePorAno: filmesPorAno,

    // Primeiro = mais antigo.
    filmeMaisAntigo:
      ordenados.length > 0
        ? {
            nome: ordenados[0].nome,
            ano: ordenados[0].ano,
          }
        : null,

    // Último = mais novo.
    filmeMaisNovo:
      ordenados.length > 0
        ? {
            nome: ordenados[ordenados.length - 1].nome,

            ano: ordenados[ordenados.length - 1].ano,
          }
        : null,
  });
});

// ======================================================
// GET /filmes/estatisticas/decadas
// ======================================================

app.get("/filmes/estatisticas/decadas", (req, res) => {
  const filmesPorDecada = {};

  tabelafilmes.forEach((filme) => {
    if (filme.ano) {
      const ano = Number(filme.ano);

      // Descobre a década.
      //
      // Exemplo:
      //
      // 1994 / 10 = 199.4
      //
      // Math.floor(199.4)
      // = 199
      //
      // 199 * 10
      // = 1990
      const decada = Math.floor(ano / 10) * 10;

      // Cria algo como:
      //
      // "Década de 1990"
      const nomeDecada = `Década de ${decada}`;

      if (filmesPorDecada[nomeDecada]) {
        filmesPorDecada[nomeDecada]++;
      } else {
        filmesPorDecada[nomeDecada] = 1;
      }
    }
  });

  res.json({
    quantidadePorDecada: filmesPorDecada,
  });
});

// ======================================================
// GET /filmes/:busca
// BUSCAR POR ID, SIGLA OU NOME
// ======================================================

// ATENÇÃO:
//
// Essa rota deve ficar DEPOIS das estatísticas.
//
// Se colocássemos antes:
//
// /filmes/estatisticas
//
// poderia ser interpretado como se
// "estatisticas" fosse o nome de um filme.
app.get("/filmes/:busca", (req, res) => {
  // Pega tudo que veio depois de /filmes/
  //
  // /filmes/BR
  // busca = "BR"
  //
  // /filmes/1
  // busca = "1"
  const busca = req.params.busca;

  // find() procura UM único filme.
  const filme = tabelafilmes.find(
    (filme) =>
      // Procura pelo ID.
      filme.id === Number(busca) ||
      // OU pela sigla.
      (filme.sigla && filme.sigla.toLowerCase() === busca.toLowerCase()) ||
      // OU pelo nome.
      (filme.nome && filme.nome.toLowerCase() === busca.toLowerCase()),
  );

  // Se não encontrou...
  if (!filme) {
    // 404 = recurso não encontrado.
    return res.status(404).json({
      mensagem: "Filme não encontrado",
    });
  }

  // Se encontrou, devolve o filme.
  res.json(filme);
});

// ======================================================
// POST /filmes
// ADICIONAR NOVO FILME
// ======================================================

app.post("/filmes", (req, res) => {
  // req.body é o JSON que veio do Postman.
  const novoFilme = req.body;

  // Verifica os campos obrigatórios.
  if (!novoFilme.nome || !novoFilme.sigla || !novoFilme.ano) {
    // 400 = requisição inválida.
    return res.status(400).json({
      mensagem: "Nome, sigla e ano são obrigatórios",
    });
  }

  // Procura se já existe a mesma sigla.
  const filmeExistente = tabelafilmes.find(
    (filme) =>
      filme.sigla &&
      filme.sigla.toLowerCase() === novoFilme.sigla.toLowerCase(),
  );

  // Se encontrou algum...
  if (filmeExistente) {
    // 409 = conflito.
    return res.status(409).json({
      mensagem: "Já existe um filme com essa sigla",
    });
  }

  // Descobre o maior ID existente.
  const maiorId = tabelafilmes.reduce((maior, filme) => {
    return filme.id > maior ? filme.id : maior;
  }, 0);

  // Novo ID será sempre maior ID + 1.
  //
  // Exemplo:
  //
  // maior ID = 10
  //
  // novo ID = 11
  novoFilme.id = maiorId + 1;

  // push() adiciona no final do array.
  tabelafilmes.push(novoFilme);

  // 201 = criado com sucesso.
  res.status(201).json({
    mensagem: "Filme adicionado com sucesso!",

    filme: novoFilme,
  });
});

// ======================================================
// PUT /filmes/:id
// ATUALIZAR FILME PELO ID
// ======================================================

app.put("/filmes/:id", (req, res) => {
  // req.params.id chega como texto.
  //
  // Number transforma:
  //
  // "5" -> 5
  const id = Number(req.params.id);

  // Pega os novos dados enviados no Body.
  const novosDados = req.body;

  // Procura pelo ID.
  const filme = tabelafilmes.find((filme) => filme.id === id);

  // Se não encontrar...
  if (!filme) {
    return res.status(404).json({
      mensagem: "Filme não encontrado",
    });
  }

  // Impedimos o usuário de alterar o ID.
  //
  // Mesmo que envie:
  //
  // {
  //   "id": 999
  // }
  //
  // esse campo será removido.
  delete novosDados.id;

  // Object.assign mistura os novos dados
  // com o objeto existente.
  //
  // Exemplo:
  //
  // antes:
  //
  // avaliacao: 8.1
  //
  // Body:
  //
  // avaliacao: 9.5
  //
  // depois:
  //
  // avaliacao: 9.5
  Object.assign(filme, novosDados);

  res.json({
    mensagem: "Filme atualizado com sucesso!",

    filme,
  });
});

// ======================================================
// DELETE /filmes/:id
// EXCLUIR FILME PELO ID
// ======================================================

app.delete("/filmes/:id", (req, res) => {
  const id = Number(req.params.id);

  // findIndex() procura a POSIÇÃO
  // do filme dentro do array.
  //
  // Exemplo:
  //
  // posição 0
  // posição 1
  // posição 2
  const indiceFilme = tabelafilmes.findIndex((filme) => filme.id === id);

  // -1 significa:
  //
  // "não encontrei".
  if (indiceFilme === -1) {
    return res.status(404).json({
      mensagem: "Filme não encontrado",
    });
  }

  // splice(posição, quantidade)
  //
  // Remove 1 elemento na posição encontrada.
  const filmeRemovido = tabelafilmes.splice(indiceFilme, 1);

  res.json({
    mensagem: "Filme removido com sucesso!",

    // splice retorna um array,
    // por isso usamos [0].
    filme: filmeRemovido[0],
  });
});

// ======================================================
// SERVIDOR
// ======================================================

// Inicia o servidor na porta 3000.
//
// Sua API fica disponível em:
//
// http://localhost:3000
app.listen(3000, () => {
  console.log("Servidor rodando na porta 3000");
});
